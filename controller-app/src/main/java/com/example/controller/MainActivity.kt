package com.example.controller

import android.os.Bundle
import android.util.Log
import android.widget.Button
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import okhttp3.*
import org.json.JSONObject
import java.io.IOException

class MainActivity : AppCompatActivity() {
    private val client = OkHttpClient()
    private val SOCKET_URL = "ws://your-backend-url.com/socket.io/" // Replace with your actual backend URL

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val btnPair = findViewById<Button>(R.id.btnPair)
        val tvStatus = findViewById<TextView>(R.id.tvStatus)

        btnPair.setOnClickListener {
            connectToBackend(tvStatus)
        }
    }

    private fun connectToBackend(tvStatus: TextView) {
        val request = Request.Builder()
            .url(SOCKET_URL + "connect")
            .build()

        // Simplified HTTP check for demo (Real app uses WebSocket)
        client.newCall(request).enqueue(object : Callback {
            override fun onFailure(call: Call, e: IOException) {
                runOnUiThread {
                    tvStatus.text = "Connection Failed"
                }
            }

            override fun onResponse(call: Call, response: Response) {
                runOnUiThread {
                    tvStatus.text = "Connected to Backend"
                    Toast.makeText(this@MainActivity, "Ready to Pair", Toast.LENGTH_SHORT).show()
                }
            }
        })
    }
}
