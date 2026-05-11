const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
require('chromedriver');
const fs = require('fs');

async function testResearchCoverLetter() {

    // =========================
    // CHROME OPTIONS
    // =========================
    let options = new chrome.Options();

    // Uncomment jika ingin fullscreen
    // options.addArguments('--start-maximized');

    let driver = await new Builder()
        .forBrowser('chrome')
        .setChromeOptions(options)
        .build();

    try {

        // =========================
        // STEP 1: LOGIN
        // =========================
        console.log('🔐 Membuka halaman login...');

        await driver.get(
            'https://toss.telkomuniversity.ac.id/login'
        );

        await driver.sleep(3000);

        // INPUT USERNAME
        await driver.findElement(By.name('username'))
            .sendKeys('zeinkurniaadikaputra');

        // INPUT PASSWORD
        await driver.findElement(By.name('password'))
            .sendKeys('Tulungagung@123');

        // CLICK LOGIN
        await driver.findElement(
            By.css('button[type="submit"]')
        ).click();

        // WAIT REDIRECT
        await driver.wait(
            until.urlContains('/dashboard'),
            15000
        );

        console.log('✅ Login berhasil');


        // =========================
        // STEP 2: OPEN FORM
        // =========================
        console.log(
            '📄 Membuka halaman Research Cover Letter...'
        );

        await driver.get(
            'https://toss.telkomuniversity.ac.id/student/research-cover-letters/create'
        );

        // WAIT FORM LOADED
        await driver.wait(
            until.elementLocated(By.id('lang')),
            10000
        );

        console.log(
            '✅ Halaman form berhasil dibuka'
        );


        // =========================
        // STEP 3: FILL FORM
        // =========================

        // =========================
        // DOCUMENT LANGUAGE
        // =========================
        let lang = await driver.findElement(
            By.id('lang')
        );

        let langOptions = await lang.findElements(
            By.tagName('option')
        );

        console.log('\n===== DOCUMENT LANGUAGE =====');

        for (let option of langOptions) {

            let text = await option.getText();
            let value = await option.getAttribute('value');

            console.log(
                'OPTION:',
                text,
                '| VALUE:',
                value
            );
        }

        // pilih option kedua jika ada
        if (langOptions.length > 1) {

            await langOptions[1].click();

            let selectedLang =
                await langOptions[1].getText();

            console.log(
                '✅ Document Language dipilih:',
                selectedLang
            );

        } else {

            console.log(
                '⚠️ Tidak ada pilihan bahasa'
            );

        }


        // =========================
        // RESEARCH TYPE
        // =========================
        let researchType = await driver.findElement(
            By.id('research_type')
        );

        let researchOptions =
            await researchType.findElements(
                By.tagName('option')
            );

        console.log('\n===== RESEARCH TYPE =====');

        for (let option of researchOptions) {

            let text = await option.getText();
            let value = await option.getAttribute('value');

            console.log(
                'OPTION:',
                text,
                '| VALUE:',
                value
            );
        }

        // pilih option pertama valid
        if (researchOptions.length > 0) {

            await researchOptions[0].click();

            let selectedResearch =
                await researchOptions[0].getText();

            console.log(
                '✅ Research Type dipilih:',
                selectedResearch
            );

        } else {

            console.log(
                '⚠️ Tidak ada option research type'
            );

        }


        // =========================
        // TOPIC
        // =========================
        await driver.findElement(By.id('topic'))
            .sendKeys(
                'Implementasi Selenium Automation Testing pada Website TOSS'
            );

        console.log('✅ Topic diisi');


        // =========================
        // MEMBERS
        // =========================
        try {

            console.log('\n===== MEMBERS =====');

            let memberSelect =
                await driver.findElement(
                    By.name('members[]')
                );

            let memberOptions =
                await memberSelect.findElements(
                    By.tagName('option')
                );

            console.log(
                'Jumlah member:',
                memberOptions.length
            );

            if (memberOptions.length > 0) {

                let memberText =
                    await memberOptions[0].getText();

                await memberOptions[0].click();

                console.log(
                    '✅ Member dipilih:',
                    memberText
                );

            } else {

                console.log(
                    '⚠️ Tidak ada member tersedia'
                );

            }

        } catch (err) {

            console.log(
                '⚠️ Members field gagal diproses:',
                err.message
            );

        }


        // =========================
        // COMPANY NAME
        // =========================
        await driver.findElement(By.id('company'))
            .sendKeys('PT Telkom Indonesia');

        console.log('✅ Company Name diisi');


        // =========================
        // DIVISION NAME
        // =========================
        await driver.findElement(
            By.id('company_division')
        ).sendKeys('Human Resource Division');

        console.log('✅ Division Name diisi');


        // =========================
        // POSITION NAME
        // =========================
        await driver.findElement(
            By.id('company_position')
        ).sendKeys('Supervisor');

        console.log('✅ Position Name diisi');


        // =========================
        // COMPANY ADDRESS
        // =========================
        await driver.findElement(
            By.id('company_address')
        ).sendKeys(
            'Jl. Telekomunikasi No.1 Bandung Jawa Barat'
        );

        console.log('✅ Company Address diisi');


        // =========================
        // SCREENSHOT BEFORE SUBMIT
        // =========================
        let beforeScreenshot =
            await driver.takeScreenshot();

        fs.writeFileSync(
            'before-submit-research.png',
            beforeScreenshot,
            'base64'
        );

        console.log(
            '📸 Screenshot before submit tersimpan'
        );


        // =========================
        // STEP 4: SUBMIT
        // =========================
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

        console.log('✅ Tombol submit diklik');


        // =========================
        // WAIT AFTER SUBMIT
        // =========================
        await driver.sleep(5000);


        // =========================
        // VALIDATION
        // =========================
        let currentUrl =
            await driver.getCurrentUrl();

        let pageSource =
            await driver.getPageSource();

        console.log('\n===== VALIDATION =====');

        console.log('Current URL:', currentUrl);

        if (
            currentUrl.includes(
                '/research-cover-letters'
            )
            &&
            !currentUrl.includes('/create')
        ) {

            console.log(
                '🎉 Form berhasil disubmit!'
            );

        } else if (
            pageSource.includes('success')
            ||
            pageSource.includes('Success')
            ||
            pageSource.includes('berhasil')
        ) {

            console.log(
                '🎉 Submit berhasil'
            );

        } else {

            console.log(
                '⚠️ Perlu pengecekan manual'
            );

        }


        // =========================
        // SCREENSHOT AFTER SUBMIT
        // =========================
        let afterScreenshot =
            await driver.takeScreenshot();

        fs.writeFileSync(
            'after-submit-research.png',
            afterScreenshot,
            'base64'
        );

        console.log(
            '📸 Screenshot after submit tersimpan'
        );


    } catch (err) {

        console.error('\n❌ ERROR:', err.message);

        // ERROR SCREENSHOT
        try {

            let errorScreenshot =
                await driver.takeScreenshot();

            fs.writeFileSync(
                'error-research.png',
                errorScreenshot,
                'base64'
            );

            console.log(
                '📸 Screenshot error tersimpan'
            );

        } catch (screenshotErr) {

            console.log(
                '⚠️ Gagal mengambil screenshot error'
            );

        }

    } finally {

        console.log('\n🛑 Menutup browser...');

        await driver.quit();

    }
}

testResearchCoverLetter();