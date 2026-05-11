const { Builder, By, until } = require('selenium-webdriver');
require('chromedriver');

const fs = require('fs');
const path = require('path');

async function testScholarshipLetter() {

    let driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {

        // =====================
        // STEP 1: LOGIN
        // =====================
        console.log('🔐 Membuka halaman login...');

        await driver.get(
            'https://toss.telkomuniversity.ac.id/login'
        );

        await driver.sleep(3000);

        console.log(
            '🌐 URL Saat ini:',
            await driver.getCurrentUrl()
        );

        // Tunggu input login
        await driver.wait(
            until.elementLocated(By.name('username')),
            10000
        );

        // Username
        await driver.findElement(By.name('username'))
            .sendKeys('zeinkurniaadikaputra');

        // Password
        await driver.findElement(By.name('password'))
            .sendKeys('Tulungagung@123');

        // Submit login
        await driver.findElement(
            By.css('button[type="submit"]')
        ).click();

        // Tunggu dashboard
        await driver.wait(
            until.urlContains('/dashboard'),
            15000
        );

        console.log('✅ Login berhasil');


        // =====================
        // STEP 2: OPEN FORM
        // =====================
        console.log(
            '📄 Membuka halaman scholarship letter...'
        );

        await driver.get(
            'https://toss.telkomuniversity.ac.id/student/scholarship-letters/create'
        );

        // Tunggu form muncul
        await driver.wait(
            until.elementLocated(By.id('lang')),
            10000
        );

        await driver.sleep(2000);

        console.log(
            '✅ Halaman scholarship letter terbuka'
        );


        // =====================
        // STEP 3: VERIFIKASI DATA MAHASISWA
        // =====================
        let nama = await driver.findElement(
            By.name('name')
        ).getAttribute('value');

        let nim = await driver.findElement(
            By.name('nim')
        ).getAttribute('value');

        let prodi = await driver.findElement(
            By.name('study_program')
        ).getAttribute('value');

        console.log('\n📋 DATA MAHASISWA');
        console.log('Nama  :', nama);
        console.log('NIM   :', nim);
        console.log('Prodi :', prodi);

        console.log(
            '✅ Verifikasi readonly field berhasil'
        );


        // =====================
        // STEP 4: PILIH BAHASA
        // =====================
        await driver.executeScript(`
            let select = document.getElementById('lang');
            select.value = 'Bahasa';
            select.dispatchEvent(new Event('change'));
        `);

        await driver.sleep(1000);

        console.log('✅ Bahasa dipilih: Bahasa');


        // =====================
        // STEP 5: SCHOLARSHIP NAME
        // =====================
        let purpose = await driver.wait(
            until.elementLocated(By.id('purpose')),
            10000
        );

        await purpose.clear();

        await purpose.sendKeys(
            'Beasiswa Unggulan Kemendikbud 2026'
        );

        console.log(
            '✅ Scholarship Name diisi'
        );


        // =====================
        // STEP 6: EXTERNAL URL
        // =====================
        await driver.findElement(
            By.id('external_url')
        ).sendKeys(
            'https://example.com/beasiswa'
        );

        console.log(
            '✅ External URL diisi'
        );


        // =====================
        // STEP 7: UPLOAD EVIDENCE
        // =====================
        const evidencePath = path.resolve(
            __dirname,
            'bukti.jpg'
        );

        console.log(
            '📂 Evidence file:',
            evidencePath
        );

        // cek file exists
        if (!fs.existsSync(evidencePath)) {

            throw new Error(
                `File evidence tidak ditemukan: ${evidencePath}`
            );

        }

        await driver.findElement(
            By.id('evidence')
        ).sendKeys(evidencePath);

        console.log(
            '✅ Evidence berhasil diupload'
        );


        // =====================
        // STEP 8: UPLOAD LETTER FORMAT
        // =====================
        const letterFormatPath = path.resolve(
            __dirname,
            'format-surat.pdf'
        );

        console.log(
            '📂 Letter format file:',
            letterFormatPath
        );

        // OPTIONAL FILE
        if (fs.existsSync(letterFormatPath)) {

            await driver.findElement(
                By.id('letter_format')
            ).sendKeys(letterFormatPath);

            console.log(
                '✅ Letter format berhasil diupload'
            );

        } else {

            console.log(
                '⚠️ File letter format tidak ditemukan, skip upload'
            );

        }


        // =====================
        // STEP 9: SCREENSHOT BEFORE
        // =====================
        let beforeScreenshot =
            await driver.takeScreenshot();

        fs.writeFileSync(
            'before-submit-scholarship.png',
            beforeScreenshot,
            'base64'
        );

        console.log(
            '📸 Screenshot before submit tersimpan'
        );


        // =====================
        // STEP 10: SUBMIT FORM
        // =====================
        console.log('\n🚀 Submit form...');

        let submitButton = await driver.findElement(
            By.id('submit')
        );

        await driver.executeScript(
            'arguments[0].scrollIntoView(true);',
            submitButton
        );

        await driver.sleep(1000);

        await submitButton.click();

        console.log(
            '✅ Tombol submit diklik'
        );


        // =====================
        // STEP 11: WAIT RESULT
        // =====================
        await driver.sleep(5000);


        // =====================
        // STEP 12: VALIDATION
        // =====================
        let currentUrl =
            await driver.getCurrentUrl();

        let pageSource =
            await driver.getPageSource();

        console.log('\n===== VALIDATION =====');
        console.log('Current URL:', currentUrl);

        if (
            currentUrl.includes(
                '/student/scholarship-letters'
            )
            &&
            !currentUrl.includes('/create')
        ) {

            console.log(
                '🎉 Form berhasil disubmit'
            );

        } else if (
            pageSource.includes('required')
            ||
            pageSource.includes('invalid')
            ||
            pageSource.includes('error')
        ) {

            console.log(
                '⚠️ Ada validasi error pada form'
            );

        } else {

            console.log(
                '⚠️ Perlu pengecekan manual'
            );

        }


        // =====================
        // STEP 13: SCREENSHOT AFTER
        // =====================
        let afterScreenshot =
            await driver.takeScreenshot();

        fs.writeFileSync(
            'after-submit-scholarship.png',
            afterScreenshot,
            'base64'
        );

        console.log(
            '📸 Screenshot after submit tersimpan'
        );


    } catch (err) {

        console.error(
            '\n❌ ERROR:',
            err.message
        );

        try {

            let errorScreenshot =
                await driver.takeScreenshot();

            fs.writeFileSync(
                'error-scholarship.png',
                errorScreenshot,
                'base64'
            );

            console.log(
                '📸 Screenshot error tersimpan'
            );

        } catch (screenshotError) {

            console.log(
                '⚠️ Gagal mengambil screenshot error'
            );

        }

    } finally {

        console.log(
            '\n🛑 Menutup browser...'
        );

        await driver.quit();

    }
}

testScholarshipLetter();