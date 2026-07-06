import { Activity, Store, Users } from "lucide-react"
import { useSearchParams } from "next/navigation"

const Dashboard = () => {

  return (
      <div className="space-y-6">
              {/* Metrics cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow">
                  <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-primary rounded-xl">
                    <Store className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">
                      Active Shops
                    </h3>
                    <span className="text-3xl font-bold">2</span>
                    <p className="text-[10px] text-primary font-bold mt-1">
                      Global workspaces
                    </p>
                  </div>
                </div>

                <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow">
                  <div className="p-3 bg-violet-50 dark:bg-violet-950/20 text-violet-600 dark:text-violet-400 rounded-xl">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">
                      System Users
                    </h3>
                    <span className="text-3xl font-bold">
                     2
                    </span>
                    <p className="text-[10px] text-violet-600 font-bold mt-1">
                      Admins & Superadmins
                    </p>
                  </div>
                </div>

                <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow">
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
                    <Activity className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">
                      Database Status
                    </h3>
                    <span className="text-sm bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 px-2.5 py-1 rounded-full font-bold">
                      HEALTHY
                    </span>
                    <p className="text-[10px] text-slate-500 mt-2">
                      Active PostgreSQL pool
                    </p>
                  </div>
                </div>
              </div>

         
            </div>
  )
}

export default Dashboard
