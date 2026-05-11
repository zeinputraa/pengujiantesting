const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
require('chromedriver');
const fs = require('fs');
const path = require('path');

async function testActiveLetter() {
    let driver = await new Builder().forBrowser('chrome').build();

    try {
        // =====================
        // STEP 1: LOGIN SSO
        // =====================
        console.log('🔐 Membuka halaman login...');
        await driver.get('https://toss.telkomuniversity.ac.id/login');
        await driver.sleep(3000);

        // Isi username & password (sesuaikan selector jika perlu)
        await driver.findElement(By.name('username')).sendKeys('zeinkurniaadikaputra');
        await driver.findElement(By.name('password')).sendKeys('Tulungagung@123');
        await driver.findElement(By.css('button[type="submit"]')).click();

        // Tunggu redirect setelah login
        await driver.wait(until.urlContains('/dashboard'), 10000);
        console.log('✅ Login berhasil!');

        // =====================
        // STEP 2: BUKA FORM
        // =====================
        await driver.get('https://toss.telkomuniversity.ac.id/student/active-letters/create');
        await driver.wait(until.elementLocated(By.id('lang')), 10000);
        console.log('✅ Halaman form terbuka');

        // =====================
        // STEP 3: ISI FORM
        // =====================

        // Pilih Bahasa Dokumen
        let lang = await driver.findElement(By.id('lang'));
        await lang.findElement(By.css('option[value="Bahasa"]')).click();
        console.log('✅ Bahasa dipilih: Bahasa');

        // Pilih Tujuan — contoh: Untuk Kebutuhan Orang Tua
        let purpose = await driver.findElement(By.id('purpose'));
        await purpose.findElement(By.css('option[value="For Parental Allowance"]')).click();
        console.log('✅ Tujuan dipilih: Untuk Kebutuhan Orang Tua');

        await driver.sleep(1000); // Tunggu field dinamis muncul

        // Isi Nama Orang Tua (muncul jika tujuan bukan lomba/beasiswa)
        await driver.findElement(By.name('parent_name')).sendKeys('Budi Santoso');
        console.log('✅ Nama orang tua diisi');

        // Isi Pekerjaan Orang Tua
        await driver.findElement(By.name('parent_occupation')).sendKeys('Wiraswasta');
        console.log('✅ Pekerjaan orang tua diisi');

        // Isi NIP Orang Tua (boleh kosong)
        // await driver.findElement(By.name('parent_id_number')).sendKeys('');

        // =====================
        // STEP 4: SCREENSHOT SEBELUM SUBMIT
        // =====================
        let screenshotBefore = await driver.takeScreenshot();
        fs.writeFileSync('before-submit-active.png', screenshotBefore, 'base64');
        console.log('📸 Screenshot sebelum submit tersimpan: before-submit-active.png');

        // =====================
        // STEP 5: SUBMIT FORM
        // =====================
        await driver.findElement(By.id('submit')).click();
        console.log('✅ Form disubmit');

        // Tunggu redirect atau pesan sukses
        await driver.sleep(3000);

        let currentUrl = await driver.getCurrentUrl();
        let pageSource = await driver.getPageSource();

        if (currentUrl.includes('/active-letters') && !currentUrl.includes('/create')) {
            console.log('🎉 Form berhasil disimpan! Redirect ke:', currentUrl);
        } else if (pageSource.includes('sukses') || pageSource.includes('berhasil')) {
            console.log('🎉 Form berhasil disimpan!');
        } else {
            console.log('⚠️ Perlu dicek manual, URL saat ini:', currentUrl);
        }

        // Screenshot setelah submit
        let screenshotAfter = await driver.takeScreenshot();
        fs.writeFileSync('after-submit-active.png', screenshotAfter, 'base64');
        console.log('📸 Screenshot setelah submit tersimpan: after-submit-active.png');

    } catch (err) {
        console.error('❌ Error:', err.message);

        // Screenshot jika error
        let screenshot = await driver.takeScreenshot();
        fs.writeFileSync('error-active.png', screenshot, 'base64');
        console.log('📸 Screenshot error tersimpan: error-active.png');

    } finally {
        await driver.quit();
    }
}

testActiveLetter();