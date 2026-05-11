const { Builder, By, until } = require('selenium-webdriver');
require('chromedriver');

async function loginToss() {
    let driver = await new Builder().forBrowser('chrome').build();

    try {
        // 1. Buka halaman login TOSS
        await driver.get('https://toss.telkomuniversity.ac.id/login');
        console.log('✅ Halaman login terbuka');

        // 2. Tunggu halaman load
        await driver.wait(until.elementLocated(By.name('username')), 10000);

        // 3. Isi username/NIM
        let username = await driver.findElement(By.name('username'));
        await username.clear();
        await username.sendKeys('zeinkurniaadikaputra');
        console.log('✅ Username diisi');

        // 4. Isi password
        let password = await driver.findElement(By.name('password'));
        await password.clear();
        await password.sendKeys('Tulungagung@123');
        console.log('✅ Password diisi');

        // 5. Klik tombol login
        let loginBtn = await driver.findElement(By.css('button[type="submit"]'));
        await loginBtn.click();
        console.log('✅ Tombol login diklik');

        // 6. Tunggu redirect setelah login
        await driver.wait(until.urlContains('/dashboard'), 10000);
        console.log('🎉 Login berhasil! URL:', await driver.getCurrentUrl());

    } catch (err) {
        console.error('❌ Error:', err.message);
    } finally {
        // Uncomment baris ini jika ingin browser otomatis tertutup
        // await driver.quit();
    }
}

loginToss();