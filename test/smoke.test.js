describe('REP home', () => {
  it('shows the home screen after launch', async () => {
    const search = await $('android=new UiSelector().textContains("Search Books")')
    await search.waitForDisplayed({ timeout: 20000 })
  })
})