package app.karakeep.quicksave

object QuickSaveUrl {
  // Ported from karakeep's patched expo-share-intent extractor (PR #3361).
  private val SCHEME = Regex("""https?://""", RegexOption.IGNORE_CASE)
  private val VALID_URL =
    Regex("""^https?://[^/?#]+""", RegexOption.IGNORE_CASE)
  private const val TRAILING_PUNCTUATION = ".,;:!?'*’‘…"
  // Characters that must be percent-encoded in a URI, plus typographic quotes.
  private const val TERMINATORS = "<>\"{}|\\^`“”«»"
  private val CLOSER_TO_OPENER = mapOf(')' to '(', ']' to '[')

  fun extract(text: String): String? {
    val scheme = SCHEME.find(text) ?: return null
    val end = scanTokenEnd(text, scheme.range.first)
    val token = text.substring(scheme.range.first, end)
    val markdownLink = token.indexOf("](")
    val url =
      if (markdownLink == -1) token else token.substring(0, markdownLink)

    // A URL alone on its line is taken verbatim: no sentence punctuation
    // to trim.
    val previousBreak = text.lastIndexOf('\n', scheme.range.first)
    val lineStart = if (previousBreak == -1) 0 else previousBreak + 1
    val nextBreak = text.indexOf('\n', scheme.range.first + token.length)
    val lineEnd = if (nextBreak == -1) text.length else nextBreak
    val line = text.substring(lineStart, lineEnd)
    if (line.trim() == url) {
      return url.takeIf { VALID_URL.containsMatchIn(it) }
    }

    val counts = HashMap<Char, Int>()
    for (character in url) {
      counts[character] = (counts[character] ?: 0) + 1
    }
    var trimmedEnd = url.length
    while (trimmedEnd > 0) {
      val last = url[trimmedEnd - 1]
      val opener = CLOSER_TO_OPENER[last]
      if (TRAILING_PUNCTUATION.indexOf(last) != -1) {
        trimmedEnd--
      } else if (
        opener != null && (counts[opener] ?: 0) < (counts[last] ?: 0)
      ) {
        counts[last] = (counts[last] ?: 1) - 1
        trimmedEnd--
      } else {
        break
      }
    }
    return url
      .substring(0, trimmedEnd)
      .takeIf { VALID_URL.containsMatchIn(it) }
  }

  // Shared links carry CJK and astral characters percent-encoded, so prose in
  // those scripts ends the URL. Scanning code points also stops before emoji.
  private fun scanTokenEnd(text: String, start: Int): Int {
    var index = start
    while (index < text.length) {
      val codePoint = Character.codePointAt(text, index)
      if (endsUrl(codePoint)) {
        break
      }
      index += Character.charCount(codePoint)
    }
    return index
  }

  private fun endsUrl(codePoint: Int): Boolean {
    if (codePoint > 0xFFFF || codePoint in 0xD800..0xDFFF) {
      return true
    }
    if (Character.isWhitespace(codePoint)) {
      return true
    }
    if (TERMINATORS.indexOf(codePoint.toChar()) != -1) {
      return true
    }
    return codePoint in 0x1100..0x11FF ||
      codePoint in 0x2E80..0x9FFF ||
      codePoint in 0xA960..0xA97F ||
      codePoint in 0xAC00..0xD7FF ||
      codePoint in 0xF900..0xFAFF ||
      codePoint in 0xFE30..0xFE4F ||
      codePoint in 0xFF00..0xFFEF
  }
}
