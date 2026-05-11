const { Builder, By, until, Key } = require('selenium-webdriver');
require('chromedriver');
const fs = require('fs');

async function testInternshipLetter() {

    let driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {

        // =====================
        // STEP 1: LOGIN SSO
        // =====================
        console.log('🔐 Membuka halaman login...');

        await driver.get('https://toss.telkomuniversity.ac.id/login');

        await driver.sleep(3000);

        let currentUrl = await driver.getCurrentUrl();

        console.log('🌐 URL Saat ini:', currentUrl);

        // Input login
        await driver.wait(
            until.elementLocated(By.name('username')),
            10000
        );

        await driver.findElement(By.name('username'))
            .sendKeys('zeinkurniaadikaputra');

        await driver.findElement(By.name('password'))
            .sendKeys('Tulungagung@123');

        await driver.findElement(
            By.css('button[type="submit"]')
        ).click();

        // Tunggu redirect dashboard
        await driver.wait(
            until.urlContains('/dashboard'),
            15000
        );

        console.log('✅ Login berhasil');

        // =====================
        // STEP 2: BUKA HALAMAN FORM
        // =====================
        console.log('📄 Membuka halaman internship letter...');

        await driver.get(
            'https://toss.telkomuniversity.ac.id/student/internship-cover-letters/create'
        );

        await driver.wait(
            until.elementLocated(By.id('lang')),
            10000
        );

        await driver.sleep(3000);

        console.log('✅ Halaman form internship terbuka');

        // =====================
        // STEP 3: PILIH BAHASA
        // =====================
        await driver.executeScript(`
            var selectEl = document.getElementById('lang');
            selectEl.value = 'Bahasa';
            selectEl.dispatchEvent(new Event('change'));
        `);

        await driver.sleep(1000);

        console.log('✅ Bahasa dipilih');

        // =====================
        // STEP 4: ISI TOPIK
        // =====================
        await driver.findElement(By.id('topic'))
            .sendKeys(
                'Implementasi Sistem Informasi Manajemen Inventaris'
            );

        console.log('✅ Topik diisi');

        // =====================
        // STEP 5: PILIH ANGGOTA (SELECT2 AJAX)
        // =====================
        console.log('👥 Memilih anggota...');

        // Klik select2 container
        let select2Container = await driver.findElement(
            By.css('.select2-selection')
        );

        await select2Container.click();

        await driver.sleep(1000);

        // Input pencarian mahasiswa
        let searchInput = await driver.findElement(
            By.css('.select2-search__field')
        );

        await searchInput.sendKeys('1204230130');

        await driver.sleep(3000);

        // Klik hasil pencarian
        let resultOption = await driver.findElement(
            By.css('.select2-results__option')
        );

        await resultOption.click();

        console.log('✅ Anggota berhasil dipilih');

        // =====================
        // STEP 6: ISI TANGGAL
        // =====================
        let startDate = await driver.findElement(
            By.name('start_date')
        );

        await startDate.clear();

        await startDate.sendKeys('2026-06-01');

        console.log('✅ Tanggal mulai diisi');

        let endDate = await driver.findElement(
            By.name('end_date')
        );

        await endDate.clear();

        await endDate.sendKeys('2026-08-31');

        console.log('✅ Tanggal selesai diisi');

        // =====================
        // STEP 7: ISI DATA PERUSAHAAN
        // =====================
        await driver.findElement(By.id('company'))
            .sendKeys('PT Telkom Indonesia');

        console.log('✅ Nama perusahaan diisi');

        await driver.findElement(By.id('company_division'))
            .sendKeys('Divisi Digital Technology');

        console.log('✅ Nama divisi diisi');

        await driver.findElement(By.id('company_position'))
            .sendKeys('IT Manager');

        console.log('✅ Nama jabatan diisi');

        await driver.findElement(By.id('company_address'))
            .sendKeys(
                'Jl. Japati No.1, Kota Bandung, Jawa Barat'
            );

        console.log('✅ Alamat perusahaan diisi');

        // =====================
        // STEP 8: SCREENSHOT SEBELUM SUBMIT
        // =====================
        let beforeScreenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            'before-submit-internship.png',
            beforeScreenshot,
            'base64'
        );

        console.log(
            '📸 Screenshot sebelum submit berhasil disimpan'
        );

        // =====================
        // STEP 9: SUBMIT FORM
        // =====================
        await driver.findElement(By.id('submit'))
            .click();

        console.log('🚀 Submit form...');

        await driver.sleep(5000);

        // =====================
        // STEP 10: VALIDASI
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

                console.log(
                    '⚠️ Ada validasi error pada form'
                );

            } else {

                console.log(
                    '⚠️ Form masih berada di halaman create'
                );
            }
        }

        // =====================
        // STEP 11: SCREENSHOT SETELAH SUBMIT
        // =====================
        let afterScreenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            'after-submit-internship.png',
            afterScreenshot,
            'base64'
        );

        console.log(
            '📸 Screenshot setelah submit berhasil disimpan'
        );

    } catch (err) {

        console.error('❌ Error:', err.message);

        let errorScreenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            'error-internship.png',
            errorScreenshot,
            'base64'
        );

        console.log(
            '📸 Screenshot error berhasil disimpan'
        );

    } finally {

        await driver.quit();

    }
}

testInternshipLetter();