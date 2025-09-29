import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const consumerKey = process.env.PESAPAL_CONSUMER_KEY;
const consumerSecret = process.env.PESAPAL_CONSUMER_SECRET;
const notificationId = process.env.PESAPAL_NOTIFICATION_ID;

// STK Push Route
app.post("/pay", async (req, res) => {
  try {
    const { phone } = req.body;

    // Step 1: Get OAuth token
    const tokenResponse = await fetch("https://cybqa.pesapal.com/pesapalv3/api/Auth/RequestToken", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ consumer_key: consumerKey, consumer_secret: consumerSecret }),
    });

    const tokenData = await tokenResponse.json();
    if (!tokenData.token) {
      return res.status(400).json({ message: "Failed to get token", error: tokenData });
    }

    const token = tokenData.token;

    // Step 2: Initiate Payment
    const paymentResponse = await fetch("https://cybqa.pesapal.com/pesapalv3/api/Transactions/SubmitOrderRequest", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        id: Date.now().toString(),
        currency: "KES",
        amount: 149,
        description: "STK Push Payment",
        callback_url: "https://your-frontend.netlify.app/callback",
        notification_id: notificationId,
        billing_address: {
          email_address: "customer@example.com",
          phone_number: phone,
          first_name: "Eric",
          last_name: "Musyoka",
        }
      })
    });

    const paymentData = await paymentResponse.json();
    res.json({ message: "STK Push Sent! Check your phone", response: paymentData });
  } catch (error) {
    res.status(500).json({ message: "Payment failed", error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
