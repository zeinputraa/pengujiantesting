const { Builder, By, until, Key } = require('selenium-webdriver');
require('chromedriver');
const fs = require('fs');

async function testCourseLetter() {
    let driver = await new Builder().forBrowser('chrome').build();

    try {
        // =====================
        // STEP 1: LOGIN SSO
        // =====================
        console.log('🔐 Membuka halaman login...');
        await driver.get('https://toss.telkomuniversity.ac.id/login');
        await driver.sleep(3000);

        // Cek apakah redirect ke SSO atau form langsung
        let currentUrl = await driver.getCurrentUrl();
        console.log('URL saat ini:', currentUrl);

        // Isi username
        await driver.wait(until.elementLocated(By.name('username')), 10000);
        await driver.findElement(By.name('username')).sendKeys('zeinkurniaadikaputra');
        await driver.findElement(By.name('password')).sendKeys('Tulungagung@123');
        await driver.findElement(By.css('button[type="submit"]')).click();

        await driver.wait(until.urlContains('/dashboard'), 15000);
        console.log('✅ Login berhasil!');

        // =====================
        // STEP 2: BUKA FORM CREATE
        // =====================
        await driver.get('https://toss.telkomuniversity.ac.id/student/course-cover-letters/create');
        await driver.wait(until.elementLocated(By.id('lang')), 10000);
        await driver.sleep(2000); // Tunggu Selectr.js load
        console.log('✅ Halaman form create terbuka');

        // =====================
        // STEP 3: PILIH BAHASA DOKUMEN
        // Selectr render custom UI, gunakan JavaScript untuk set value
        // =====================
        await driver.executeScript(`
            var selectEl = document.getElementById('lang');
            selectEl.value = 'Bahasa';
            selectEl.dispatchEvent(new Event('change'));
        `);
        await driver.sleep(1500); // Tunggu course list update sesuai bahasa
        console.log('✅ Bahasa dipilih: Bahasa');

        // =====================
        // STEP 4: PILIH MATAKULIAH (via Selectr custom dropdown)
        // =====================
        // Klik area Selectr untuk buka dropdown matakuliah
        let courseSelectr = await driver.findElement(
            By.css('.selectr-container') // container pertama = matakuliah
        );
        await courseSelectr.click();
        await driver.sleep(500);

        // Cari dan klik option matakuliah yang diinginkan
        let courseOption = await driver.findElement(
            By.xpath("//li[contains(@class,'selectr-option') and text()='KEAMANAN SISTEM INFORMASI']")
        );
        await courseOption.click();
        await driver.sleep(500);
        console.log('✅ Matakuliah dipilih: KEAMANAN SISTEM INFORMASI');

        // =====================
        // STEP 5: PILIH ANGGOTA (multi-select via Selectr)
        // =====================
        // Set langsung via JavaScript karena multi-select Selectr kompleks
        await driver.executeScript(`
            // Gunakan instance selector2 yang sudah ada
            var select = document.querySelector('select[name="members[]"]');
            // Pilih NIM tertentu (ZEIN KURNIA ADIKA PUTRA = 1204230130)
            for (var i = 0; i < select.options.length; i++) {
                if (select.options[i].value === '1204230130') {
                    select.options[i].selected = true;
                }
            }
        `);
        console.log('✅ Anggota dipilih');

        // =====================
        // STEP 6: ISI DATA PERUSAHAAN
        // =====================
        await driver.findElement(By.name('company')).sendKeys('PT Telkom Indonesia');
        console.log('✅ Nama perusahaan diisi');

        await driver.findElement(By.name('company_division')).sendKeys('Divisi IT');
        console.log('✅ Nama divisi diisi');

        await driver.findElement(By.name('company_position')).sendKeys('Software Engineer');
        console.log('✅ Jabatan diisi');

        await driver.findElement(By.name('company_address'))
            .sendKeys('Jl. Japati No.1, Bandung, Jawa Barat 40133');
        console.log('✅ Alamat perusahaan diisi');

        // =====================
        // STEP 7: SCREENSHOT SEBELUM SUBMIT
        // =====================
        let screenshotBefore = await driver.takeScreenshot();
        fs.writeFileSync('before-submit-course.png', screenshotBefore, 'base64');
        console.log('📸 Screenshot sebelum submit: before-submit-course.png');

        // =====================
        // STEP 8: SUBMIT FORM
        // =====================
        await driver.findElement(By.id('submit')).click();
        console.log('✅ Form disubmit...');

        await driver.sleep(4000);

        let afterUrl = await driver.getCurrentUrl();

        if (!afterUrl.includes('/create')) {
            console.log('🎉 Form berhasil! Redirect ke:', afterUrl);
        } else {
            // Cek pesan error jika ada
            let pageSource = await driver.getPageSource();
            if (pageSource.includes('invalid') || pageSource.includes('required')) {
                console.log('⚠️ Ada validasi error, cek screenshot');
            } else {
                console.log('⚠️ Masih di halaman create, URL:', afterUrl);
            }
        }

        // Screenshot setelah submit
        let screenshotAfter = await driver.takeScreenshot();
        fs.writeFileSync('after-submit-course.png', screenshotAfter, 'base64');
        console.log('📸 Screenshot setelah submit: after-submit-course.png');

    } catch (err) {
        console.error('❌ Error:', err.message);
        let screenshot = await driver.takeScreenshot();
        fs.writeFileSync('error-course.png', screenshot, 'base64');
        console.log('📸 Screenshot error: error-course.png');
    } finally {
        await driver.quit();
    }
}

testCourseLetter();