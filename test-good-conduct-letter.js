const { Builder, By, until } = require('selenium-webdriver');
require('chromedriver');

const fs = require('fs');

async function testGoodConductLetter() {

    let driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {

        // =====================
        // STEP 1: LOGIN SSO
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
        console.log('📄 Membuka halaman Surat Berkelakuan Baik...');

        await driver.get(
            'https://toss.telkomuniversity.ac.id/student/good-conduct-letters/create'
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
        // STEP 4: PILIH TUJUAN
        // =====================
        let purposeSelect = await driver.findElement(
            By.id('purpose')
        );

        await purposeSelect.sendKeys('Scholarship');

        console.log('✅ Purpose dipilih');

        // =====================
        // STEP 5: ISI DESKRIPSI
        // =====================
        await driver.findElement(
            By.css('input[name="description"]')
        ).sendKeys(
            'Pengajuan beasiswa akademik Telkom University tahun 2026'
        );

        console.log('✅ Description diisi');

        // =====================
        // STEP 6: SCREENSHOT BEFORE
        // =====================
        let beforeScreenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            'before-submit-good-conduct.png',
            beforeScreenshot,
            'base64'
        );

        console.log(
            '📸 Screenshot sebelum submit berhasil disimpan'
        );

        // =====================
        // STEP 7: SUBMIT
        // =====================
        await driver.findElement(By.id('submit'))
            .click();

        console.log('🚀 Submit form...');

        await driver.sleep(5000);

        // =====================
        // STEP 8: VALIDASI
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
        // STEP 9: SCREENSHOT AFTER
        // =====================
        let afterScreenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            'after-submit-good-conduct.png',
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
            'error-good-conduct.png',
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

testGoodConductLetter();