import { db } from '../../config/db';
import { redisClient } from '../../config/redis';
import { env } from '../../config/env';
import { ApiError } from '../../utils/ApiError';
import { revokeAllShopSessions } from '../../utils/redisSession';
import { CreateShopInput, UpdateShopInput } from './shops.validation';
import { uploadFile, deleteFileFromUrl } from '../../utils/storage.util';

export interface Shop {
  id: number;
  shop_name: string;
  address: string;
  phone: string;
  email: string;
  status: 'active' | 'inactive';
  logo_small: string;
  logo_medium: string;
  logo_large: string;
  domain: string | null;
  subdomain: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface ShopLogoFiles {
  logo_small: Express.Multer.File;
  logo_medium: Express.Multer.File;
  logo_large: Express.Multer.File;
}

export interface UpdateShopLogoFiles {
  logo_small?: Express.Multer.File;
  logo_medium?: Express.Multer.File;
  logo_large?: Express.Multer.File;
}

export class ShopsService {
  /**
   * Create a new shop inside a Knex transaction, uploading branding assets to Firebase Storage
   */
  public async createShop(data: CreateShopInput, files: ShopLogoFiles): Promise<Shop> {
    return await db.transaction(async (trx) => {
      let finalSubdomain: string | null = null;

      // 1. Resolve subdomain if custom domain is absent
      if (!data.domain) {
        const slug = data.subdomain || data.shop_name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

        finalSubdomain = `${slug}.${env.PLATFORM_ROOT_DOMAIN}`;

        const existingSubdomain = await trx<Shop>('shops')
          .where({ subdomain: finalSubdomain })
          .first();

        if (existingSubdomain) {
          throw new ApiError(400, 'Subdomain derived from this shop name already exists');
        }
      }

      // Check custom domain collision
      if (data.domain) {
        const existingDomain = await trx<Shop>('shops')
          .where({ domain: data.domain })
          .first();

        if (existingDomain) {
          throw new ApiError(400, 'Custom domain already in use');
        }
      }

      const domainOrSubdomain = data.domain || finalSubdomain!;
      const timestamp = Date.now();

      // 2. Upload logo files using destination path syntax: shops/{domain_or_subdomain}/{timestamp}/{filename}
      const logoSmallPath = `shops/${domainOrSubdomain}/${timestamp}/small_${files.logo_small.originalname}`;
      const logoMediumPath = `shops/${domainOrSubdomain}/${timestamp}/medium_${files.logo_medium.originalname}`;
      const logoLargePath = `shops/${domainOrSubdomain}/${timestamp}/large_${files.logo_large.originalname}`;

      const logoSmallUrl = await uploadFile(files.logo_small.buffer, logoSmallPath, files.logo_small.mimetype);
      const logoMediumUrl = await uploadFile(files.logo_medium.buffer, logoMediumPath, files.logo_medium.mimetype);
      const logoLargeUrl = await uploadFile(files.logo_large.buffer, logoLargePath, files.logo_large.mimetype);

      const [newShop] = await trx<Shop>('shops')
        .insert({
          shop_name: data.shop_name,
          address: data.address,
          phone: data.phone,
          email: data.email,
          logo_small: logoSmallUrl,
          logo_medium: logoMediumUrl,
          logo_large: logoLargeUrl,
          domain: data.domain || null,
          subdomain: finalSubdomain,
          status: 'active',
        })
        .returning('*');

      // 3. Check for shop admin user email conflict
      const existingUser = await trx('users').where({ email: data.email }).first();
      if (existingUser) {
        throw new ApiError(
          400,
          `A user with the shop email '${data.email}' already exists. Please use a unique email for the shop.`
        );
      }

      // 4. Create shop admin user
      await trx('users').insert({
        email: data.email,
        password: 'admin123', // Default password for shop admins
        name: `${data.shop_name} Admin`,
        role: 'admin',
        shop_id: newShop.id,
      });

      // Cache status in Redis
      const cacheKey = `shop:status:${newShop.id}`;
      await redisClient.set(cacheKey, 'active', { EX: 3600 });

      return newShop;
    });
  }

  /**
   * Update shop details, rotating logo files in Firebase Storage if updated
   */
  public async updateShop(id: number, data: UpdateShopInput, files?: UpdateShopLogoFiles): Promise<Shop> {
    return await db.transaction(async (trx) => {
      const shop = await trx<Shop>('shops').where({ id }).first();
      if (!shop) {
        throw new ApiError(404, 'Shop not found');
      }

      // Check custom domain collision
      if (data.domain && data.domain !== shop.domain) {
        const existingDomain = await trx<Shop>('shops')
          .where({ domain: data.domain })
          .whereNot({ id })
          .first();

        if (existingDomain) {
          throw new ApiError(400, 'Custom domain already in use');
        }
      }

      // Check subdomain collision
      if (data.subdomain) {
        const finalSubdomain = `${data.subdomain}.${env.PLATFORM_ROOT_DOMAIN}`;
        if (finalSubdomain !== shop.subdomain) {
          const existingSubdomain = await trx<Shop>('shops')
            .where({ subdomain: finalSubdomain })
            .whereNot({ id })
            .first();

          if (existingSubdomain) {
            throw new ApiError(400, 'Subdomain already in use');
          }
          data.subdomain = finalSubdomain;
        }
      }

      const domainOrSubdomain = data.domain || shop.domain || shop.subdomain || `shop_${id}`;
      const timestamp = Date.now();
      const updatedLogoUrls: Partial<Shop> = {};

      // 1. Process logo_small update
      if (files?.logo_small) {
        const destination = `shops/${domainOrSubdomain}/${timestamp}/${files.logo_small.originalname}`;
        updatedLogoUrls.logo_small = await uploadFile(files.logo_small.buffer, destination, files.logo_small.mimetype);

        if (shop.logo_small) {
          try {
            await deleteFileFromUrl(shop.logo_small);
          } catch (err) {
            console.warn('[Shops Service] Failed to remove obsolete logo_small file:', err);
          }
        }
      }

      // 2. Process logo_medium update
      if (files?.logo_medium) {
        const destination = `shops/${domainOrSubdomain}/${timestamp}/${files.logo_medium.originalname}`;
        updatedLogoUrls.logo_medium = await uploadFile(files.logo_medium.buffer, destination, files.logo_medium.mimetype);

        if (shop.logo_medium) {
          try {
            await deleteFileFromUrl(shop.logo_medium);
          } catch (err) {
            console.warn('[Shops Service] Failed to remove obsolete logo_medium file:', err);
          }
        }
      }

      // 3. Process logo_large update
      if (files?.logo_large) {
        const destination = `shops/${domainOrSubdomain}/${timestamp}/${files.logo_large.originalname}`;
        updatedLogoUrls.logo_large = await uploadFile(files.logo_large.buffer, destination, files.logo_large.mimetype);

        if (shop.logo_large) {
          try {
            await deleteFileFromUrl(shop.logo_large);
          } catch (err) {
            console.warn('[Shops Service] Failed to remove obsolete logo_large file:', err);
          }
        }
      }

      const [updatedShop] = await trx<Shop>('shops')
        .where({ id })
        .update({
          ...data,
          ...updatedLogoUrls,
          updated_at: db.fn.now(),
        })
        .returning('*');

      // Update status cache
      if (data.status) {
        const cacheKey = `shop:status:${id}`;
        await redisClient.set(cacheKey, data.status, { EX: 3600 });

        if (data.status === 'inactive') {
          await revokeAllShopSessions(id);
        }
      }

      return updatedShop;
    });
  }

  /**
   * Delete a shop permanently, purging active sessions, storage files, and cascade deleting linked users
   */
  public async deleteShop(id: number): Promise<void> {
    const shop = await db<Shop>('shops').where({ id }).first();
    if (!shop) {
      throw new ApiError(404, 'Shop not found');
    }

    // Purge files first
    if (shop.logo_small) {
      try { await deleteFileFromUrl(shop.logo_small); } catch (e) { console.warn(e); }
    }
    if (shop.logo_medium) {
      try { await deleteFileFromUrl(shop.logo_medium); } catch (e) { console.warn(e); }
    }
    if (shop.logo_large) {
      try { await deleteFileFromUrl(shop.logo_large); } catch (e) { console.warn(e); }
    }

    await revokeAllShopSessions(id);
    await redisClient.del(`shop:status:${id}`);
    await db('shops').where({ id }).del();
  }

  /**
   * Retrieve shop details
   */
  public async getShopById(id: number): Promise<Shop> {
    const shop = await db<Shop>('shops').where({ id }).first();
    if (!shop) {
      throw new ApiError(404, 'Shop not found');
    }
    return shop;
  }

  /**
   * Retrieve all shops with pagination and search
   */
  public async getAllShops(options?: { search?: string, page?: number, limit?: number }): Promise<{ shops: Shop[], total: number }> {
    const query = db<Shop>('shops');

    if (options?.search) {
      const searchPattern = `%${options.search}%`;
      query.where(function() {
        this.where('shop_name', 'ilike', searchPattern)
            .orWhere('domain', 'ilike', searchPattern)
            .orWhere('subdomain', 'ilike', searchPattern)
            .orWhere('email', 'ilike', searchPattern)
            .orWhere('phone', 'ilike', searchPattern)
            .orWhereRaw('status::text ILIKE ?', [searchPattern]);
      });
    }

    const countQuery = query.clone();
    const countResult = await countQuery.count<{ count: string | number }>('* as count').first();
    const total = parseInt(String(countResult?.count || 0), 10);

    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const offset = (page - 1) * limit;

    const shops = await query.select('*').orderBy('created_at', 'desc').limit(limit).offset(offset);

    return { shops, total };
  }

  /**
   * Resolve shop by domain, subdomain, or subdomain prefix
   */
  public async resolveShop(domainQuery: string): Promise<Shop> {
    const shop = await db<Shop>('shops')
      .where({ domain: domainQuery })
      .orWhere({ subdomain: domainQuery })
      .orWhere('subdomain', 'like', `${domainQuery}.%`)
      .first();

    if (!shop) {
      throw new ApiError(404, 'Shop not found');
    }
    return shop;
  }
}
