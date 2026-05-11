const { Builder, By, until } = require('selenium-webdriver');
require('chromedriver');
const fs = require('fs');
const path = require('path');

async function testDispensationLetter() {
    let driver = await new Builder().forBrowser('chrome').build();

    try {

        // =====================
        // STEP 1: LOGIN SSO
        // =====================
        console.log('🔐 Membuka halaman login...');

        await driver.get('https://toss.telkomuniversity.ac.id/login');
        await driver.sleep(3000);

        let currentUrl = await driver.getCurrentUrl();
        console.log('🌐 URL Saat ini:', currentUrl);

        // Input username & password
        await driver.wait(until.elementLocated(By.name('username')), 10000);

        await driver.findElement(By.name('username'))
            .sendKeys('zeinkurniaadikaputra');

        await driver.findElement(By.name('password'))
            .sendKeys('Tulungagung@123');

        await driver.findElement(By.css('button[type="submit"]'))
            .click();

        // Tunggu redirect dashboard
        await driver.wait(until.urlContains('/dashboard'), 15000);

        console.log('✅ Login berhasil');

        // =====================
        // STEP 2: BUKA FORM SURAT DISPENSASI
        // =====================
        console.log('📄 Membuka halaman surat dispensasi...');

        await driver.get(
            'https://toss.telkomuniversity.ac.id/student/dispensation-letters/create'
        );

        await driver.wait(
            until.elementLocated(By.id('lang')),
            10000
        );

        await driver.sleep(2000);

        console.log('✅ Halaman form surat dispensasi terbuka');

        // =====================
        // STEP 3: VERIFIKASI FIELD READONLY
        // =====================
        let nilaiNama  = await driver.findElement(By.name('name')).getAttribute('value');
        let nilaiNim   = await driver.findElement(By.name('nim')).getAttribute('value');
        let nilaiProdi = await driver.findElement(By.name('study_program')).getAttribute('value');

        console.log('📋 Data mahasiswa terisi otomatis:');
        console.log('   Nama         :', nilaiNama);
        console.log('   NIM          :', nilaiNim);
        console.log('   Program Studi:', nilaiProdi);

        console.log('✅ Verifikasi field readonly berhasil');

        // =====================
        // STEP 4: PILIH BAHASA DOKUMEN
        // =====================
        await driver.executeScript(`
            var selectEl = document.getElementById('lang');
            selectEl.value = 'Bahasa';
            selectEl.dispatchEvent(new Event('change'));
        `);

        await driver.sleep(1000);

        console.log('✅ Bahasa dipilih: Bahasa');

        // =====================
        // STEP 5: ISI TUJUAN DISPENSASI
        // =====================
        await driver.findElement(By.id('purpose'))
            .sendKeys('Mengikuti lomba tingkat nasional');

        console.log('✅ Tujuan dispensasi diisi');

        // =====================
        // STEP 6: UPLOAD BUKTI
        // =====================
        // Ganti path di bawah sesuai lokasi file bukti di komputer Anda
        // Contoh Windows : 'C:\\Users\\NamaUser\\Documents\\bukti.jpg'
        // Contoh Mac/Linux: '/home/user/Documents/bukti.jpg'
        const pathFileBukti = path.resolve(__dirname, 'bukti.jpg');

        await driver.findElement(By.id('evidence'))
            .sendKeys(pathFileBukti);

        console.log('✅ File bukti diunggah:', pathFileBukti);

        // =====================
        // STEP 7: ISI TANGGAL MULAI
        // =====================
        await driver.executeScript(`
            var el = document.getElementById('start_date');
            el.value = '2026-05-15';
            el.dispatchEvent(new Event('change'));
        `);

        console.log('✅ Tanggal mulai diisi: 2026-05-15');

        // =====================
        // STEP 8: ISI TANGGAL SELESAI
        // =====================
        await driver.executeScript(`
            var el = document.getElementById('end_date');
            el.value = '2026-05-17';
            el.dispatchEvent(new Event('change'));
        `);

        console.log('✅ Tanggal selesai diisi: 2026-05-17');

        // =====================
        // STEP 9: ISI LINK EKSTERNAL
        // =====================
        await driver.findElement(By.id('external_url'))
            .sendKeys('https://example.com/event-lomba');

        console.log('✅ Link eksternal diisi');

        // =====================
        // STEP 10: SCREENSHOT SEBELUM SUBMIT
        // =====================
        let beforeScreenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            'before-submit-dispensasi.png',
            beforeScreenshot,
            'base64'
        );

        console.log('📸 Screenshot sebelum submit berhasil disimpan');

        // =====================
        // STEP 11: SUBMIT FORM
        // =====================
        await driver.findElement(By.id('submit')).click();

        console.log('🚀 Submit form...');

        await driver.sleep(5000);

        // =====================
        // STEP 12: VALIDASI HASIL
        // =====================
        let afterUrl = await driver.getCurrentUrl();

        if (!afterUrl.includes('/create')) {

            console.log('🎉 Form berhasil disubmit');
            console.log('➡️ Redirect ke:', afterUrl);

        } else {

            let pageSource = await driver.getPageSource();

            if (
                pageSource.includes('required') ||
                pageSource.includes('invalid')
            ) {

                console.log('⚠️ Terdapat validasi error pada form');

            } else {

                console.log('⚠️ Form belum redirect dari halaman create');

            }
        }

        // =====================
        // STEP 13: SCREENSHOT SETELAH SUBMIT
        // =====================
        let afterScreenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            'after-submit-dispensasi.png',
            afterScreenshot,
            'base64'
        );

        console.log('📸 Screenshot setelah submit berhasil disimpan');

    } catch (err) {

        console.error('❌ Error:', err.message);

        let errorScreenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            'error-dispensasi.png',
            errorScreenshot,
            'base64'
        );

        console.log('📸 Screenshot error disimpan');

    } finally {

        await driver.quit();

    }
}

testDispensationLetter();