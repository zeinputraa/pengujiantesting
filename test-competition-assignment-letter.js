const { Builder, By, until } = require('selenium-webdriver');
require('chromedriver');

const fs = require('fs');

async function testCompetitionAssignmentLetter() {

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

        await driver.wait(
            until.urlContains('/dashboard'),
            15000
        );

        console.log('✅ Login berhasil');

        // =====================
        // STEP 2: OPEN FORM
        // =====================
        console.log('📄 Membuka halaman Surat Tugas Kompetisi...');

        await driver.get(
            'https://toss.telkomuniversity.ac.id/student/competition-assignment-letters/create'
        );

        await driver.wait(
            until.elementLocated(By.id('lang')),
            10000
        );

        await driver.sleep(2000);

        console.log('✅ Form berhasil dibuka');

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
        // STEP 4: ISI NAMA LOMBA
        // =====================
        await driver.findElement(By.id('comp_name'))
            .sendKeys(
                'National Cyber Security Competition 2026'
            );

        console.log('✅ Nama lomba diisi');

        // =====================
        // STEP 5: ISI TANGGAL KOMPETISI
        // =====================
        let compDate = await driver.findElement(
            By.id('comp_date')
        );

        await compDate.clear();

        await compDate.sendKeys('2026-08-15');

        console.log('✅ Tanggal kompetisi diisi');

        // =====================
        // STEP 6: PILIH JENIS KOMPETISI
        // =====================
        let compType = await driver.findElement(
            By.id('comp_type')
        );

        await compType.sendKeys(
            'International Competition'
        );

        console.log('✅ Jenis kompetisi dipilih');

        // =====================
        // STEP 7: ISI URL KOMPETISI
        // =====================
        await driver.findElement(By.id('comp_url'))
            .sendKeys(
                'https://cybersecuritycompetition2026.com'
            );

        console.log('✅ URL kompetisi diisi');

        // =====================
        // STEP 8: SCREENSHOT BEFORE
        // =====================

        // Tunggu form stabil sebelum screenshot
        await driver.wait(
            until.elementLocated(By.id('submit')),
            5000
        );

        await driver.sleep(1000);

        let beforeScreenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            'before-submit-competition.png',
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
                    '⚠️ Terdapat validasi error'
                );

            } else {

                console.log(
                    '⚠️ Form masih berada di halaman create'
                );
            }
        }

        // =====================
        // STEP 11: SCREENSHOT AFTER
        // =====================

        // Tunggu halaman selesai load sebelum screenshot
        await driver.wait(
            until.elementLocated(By.css('body')),
            10000
        );

        await driver.sleep(2000);

        let afterScreenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            'after-submit-competition.png',
            afterScreenshot,
            'base64'
        );

        console.log(
            '📸 Screenshot setelah submit berhasil disimpan'
        );

    } catch (err) {

        console.error('❌ Error:', err.message);

        // Tunggu sejenak agar halaman error selesai render
        await driver.sleep(2000);

        let errorScreenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            'error-competition.png',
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

testCompetitionAssignmentLetter();