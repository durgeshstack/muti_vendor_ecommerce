async function run() {
  try {
    const loginRes = await fetch('http://localhost:5001/api/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: '1234@qwer',
      }),
    });

    const loginData = await loginRes.json() as any;
    console.log('Login Response:', JSON.stringify(loginData, null, 2));

    const cookie = loginRes.headers.get('set-cookie');
    console.log('Cookie received:', cookie);

    const response = await fetch('http://localhost:5001/api/v1/shops', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookie || '',
      },
      body: JSON.stringify({
        shop_name: 'Shop Test',
        address: 'Test Address',
        phone: '1234567890',
        email: 'testshop@test.com',
        domain: '',
        subdomain: 'testshop',
      }),
    });

    const responseData = await response.json();
    console.log('API Status:', response.status);
    console.log('API Response:', responseData);
  } catch (error) {
    console.error('Error:', error);
  }
}

run();
