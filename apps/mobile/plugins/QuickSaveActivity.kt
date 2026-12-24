package app.karakeep.quicksave

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.os.Handler
import android.util.Log
import android.view.Gravity
import android.widget.FrameLayout
import android.widget.TextView

import org.json.JSONObject

import java.io.File
import java.net.HttpURLConnection
import java.net.Proxy
import java.net.URL

class QuickSaveActivity : Activity() {
  private val tag = "QuickSave"

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val shared = intent?.getStringExtra(Intent.EXTRA_TEXT)?.trim()
    if (shared.isNullOrEmpty()) {
      finish()
      return
    }
    val subject = intent?.getStringExtra(Intent.EXTRA_SUBJECT)?.trim()
    val settings = loadSettings()
    if (settings == null) {
      handOff(shared, subject)
      return
    }
    Thread { deliver(settings, shared, subject) }.start()
  }

  private fun deliver(settings: Settings, shared: String, subject: String?) {
    val result = post(settings, shared, subject)
    runOnUiThread {
      if (result == null) handOff(shared, subject) else flash(result)
    }
  }

  private fun post(
    settings: Settings,
    shared: String,
    subject: String?,
  ): String? {
    val payload = JSONObject()
    val link = QuickSaveUrl.extract(shared)
    if (link != null) {
      payload.put("type", "link")
      payload.put("url", link)
      if (!subject.isNullOrEmpty()) payload.put("title", subject)
    } else {
      payload.put("type", "text")
      payload.put("text", shared)
    }
    return runCatching {
      val endpoint = URL(
        "${settings.address.trimEnd('/')}/api/v1/bookmarks",
      )
      val call = endpoint.openConnection(Proxy.NO_PROXY) as HttpURLConnection
      call.requestMethod = "POST"
      call.connectTimeout = 8000
      call.readTimeout = 8000
      call.doOutput = true
      call.setRequestProperty("Content-Type", "application/json")
      call.setRequestProperty("Authorization", "Bearer ${settings.apiKey}")
      call.outputStream.use { it.write(payload.toString().toByteArray()) }
      when (call.responseCode) {
        201 -> "Saved to Karakeep"
        200 -> "Already in Karakeep"
        else -> null
      }
    }.getOrElse {
      Log.e(tag, "bookmark request failed", it)
      null
    }
  }

  private fun loadSettings(): Settings? {
    val file = File(filesDir, "quick-save.json")
    if (!file.isFile) return null
    return runCatching {
      val json = JSONObject(file.readText())
      val address = json.optString("address").trim()
      val apiKey = json.optString("apiKey").trim()
      val valid = address.isNotEmpty() && apiKey.isNotEmpty()
      if (valid) Settings(address, apiKey) else null
    }.getOrElse {
      Log.e(tag, "could not read settings", it)
      null
    }
  }

  private fun handOff(shared: String, subject: String?) {
    val launch = packageManager.getLaunchIntentForPackage(packageName)
    if (launch == null) {
      Log.w(tag, "no launch activity to hand the share to")
      finish()
      return
    }
    launch.action = Intent.ACTION_SEND
    launch.type = "text/plain"
    launch.putExtra(Intent.EXTRA_TEXT, shared)
    subject?.let { launch.putExtra(Intent.EXTRA_SUBJECT, it) }
    runCatching { startActivity(launch) }
      .onFailure { Log.e(tag, "could not hand off the share", it) }
    finish()
  }

  private fun flash(message: String) {
    val scale = resources.displayMetrics.density
    val label = TextView(this).apply {
      text = message
      setTextColor(Color.WHITE)
      textSize = 16f
      gravity = Gravity.CENTER
      setPadding(
        (20 * scale).toInt(),
        (12 * scale).toInt(),
        (20 * scale).toInt(),
        (12 * scale).toInt(),
      )
      background = GradientDrawable().apply {
        cornerRadius = 24 * scale
        setColor(Color.argb(235, 24, 24, 27))
      }
    }
    val root = FrameLayout(this).apply {
      setPadding(0, 0, 0, (96 * scale).toInt())
      addView(
        label,
        FrameLayout.LayoutParams(
          FrameLayout.LayoutParams.WRAP_CONTENT,
          FrameLayout.LayoutParams.WRAP_CONTENT,
          Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL,
        ),
      )
    }
    setContentView(root)
    Handler(mainLooper).postDelayed({ finish() }, 1500)
  }

  private data class Settings(val address: String, val apiKey: String)
}
