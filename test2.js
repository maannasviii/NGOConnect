async function run() {
  try {
    const res2 = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'aarav.sharma0@example.com',
        password: 'User@1234'
      })
    });
    console.log('Login status:', res2.status, await res2.text());
  } catch (err) {
    console.error('Error:', err);
  }
}
run();
