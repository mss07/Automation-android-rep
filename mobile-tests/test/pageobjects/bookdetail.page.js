const BasePage = require('./base.page')

/**
 * Book Detail. Ids confirmed on device 2026-12-17 via page-source dump:
 * bookTitle, book_rating, book_rating_text, authorName, publisherName.
 */
class BookDetailPage extends BasePage {
    get marker () { return $('id=bookTitle') }

    get title () { return $('id=bookTitle') }
    get rating () { return $('id=book_rating') }
    get ratingText () { return $('id=book_rating_text') }
    get author () { return $('id=authorName') }
    get publisher () { return $('id=publisherName') }
    get summary () { return $('id=bookSummary') }
    get language () { return $('id=language') }
    get ageGroup () { return $('id=age_group') }
    get genre () { return $('id=genre') }
    get pages () { return $('id=pages') }
    get year () { return $('id=year') }
    get downloadCount () { return $('id/download_count') }
    get startReading () { return $('id=btnStartReading') }
    get back () { return $('android=new UiSelector().descriptionContains("Navigate up")') }

    async read () {
        const readField = async (el) => (await el.getText().catch(() => '')).trim()
        return {
            title: await readField(this.title),
            rating: await readField(this.ratingText),
            author: await readField(this.author),
            publisher: await readField(this.publisher),
            summary: await readField(this.summary),
            language: await readField(this.language),
            ageGroup: await readField(this.ageGroup),
            genre: await readField(this.genre),
            pages: await readField(this.pages),
            year: await readField(this.year),
            downloads: await readField(this.downloadCount),
        }
    }

    async goBack () {
        if (await this.back.isExisting()) {
            await this.back.click().catch(() => {})
        } else {
            await browser.back().catch(() => {})
        }
        await browser.pause(1500)
        return this
    }
}

module.exports = new BookDetailPage()