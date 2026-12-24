package app.karakeep.quicksave

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class QuickSaveUrlTest {
  @Test
  fun keepsBalancedParentheses() {
    val url = "https://en.wikipedia.org/wiki/Bug_(Schiffbau)"
    assertEquals(url, QuickSaveUrl.extract(url))
  }

  @Test
  fun trimsSentencePunctuationAroundAWrappedLink() {
    assertEquals(
      "https://example.com/x",
      QuickSaveUrl.extract("Look at (https://example.com/x)."),
    )
  }

  @Test
  fun keepsAWholeLineVerbatim() {
    assertEquals(
      "https://example.com/a?b=c.",
      QuickSaveUrl.extract("https://example.com/a?b=c."),
    )
    assertEquals(
      "https://example.com/a?b=c.",
      QuickSaveUrl.extract("Title\nhttps://example.com/a?b=c."),
    )
  }

  @Test
  fun endsAtCjkText() {
    assertEquals(
      "https://example.com/x",
      QuickSaveUrl.extract("https://example.com/x标题"),
    )
  }

  @Test
  fun endsAtMarkdownLinkLabel() {
    assertEquals(
      "https://example.com/a",
      QuickSaveUrl.extract("[https://example.com/a](https://example.com/b)"),
    )
  }

  @Test
  fun endsAtEmoji() {
    assertEquals(
      "https://example.com/",
      QuickSaveUrl.extract("https://example.com/😀"),
    )
  }

  @Test
  fun trimsAnUnmatchedClosingBracket() {
    assertEquals(
      "https://example.com/x",
      QuickSaveUrl.extract("see https://example.com/x]."),
    )
  }

  @Test
  fun endsAtAnEmojiInsideThePath() {
    assertEquals(
      "https://example.com/a",
      QuickSaveUrl.extract("https://example.com/a😀b"),
    )
  }

  @Test
  fun rejectsNonHttpAndEmpty() {
    assertNull(QuickSaveUrl.extract("no url here"))
    assertNull(QuickSaveUrl.extract("ftp://example.com/file"))
  }
}
