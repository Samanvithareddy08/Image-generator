import userModel from "../models/userModel.js";
import FormData from "form-data";
import axios from "axios";
import jwt from "jsonwebtoken";

export const generateImage = async (req, res) => {
  try {
    // Extract prompt from body
    const { prompt } = req.body;
    if (!prompt) {
      return res.json({ success: false, message: "Missing prompt" });
    }

    // Extract userId from Authorization header token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const token = authHeader.split(" ")[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET); // Use your JWT secret key
    } catch (err) {
      return res.status(401).json({ success: false, message: "Invalid Token" });
    }

    const userId = decoded.id; // Assuming your JWT payload contains "id"

    // Fetch user from DB
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User Not Found" });
    }

    // Check if user has sufficient credit balance
    if (user.creditBalance <= 0) {
      return res.json({
        success: false,
        message: "No Credit Balance",
        creditBalance: user.creditBalance,
      });
    }

    // Debugging API Key
    console.log("ClipDrop API Key:", process.env.CLIPDROP_API);

    const formData = new FormData();
    formData.append("prompt", prompt);

    const { data } = await axios.post(
      "https://clipdrop-api.co/text-to-image/v1",
      formData,
      {
        headers: {
          "x-api-key": process.env.CLIPDROP_API,
        },
        responseType: "arraybuffer",
      }
    );

    const base64Image = Buffer.from(data, "binary").toString("base64");
    const resultImage = `data:image/png;base64,${base64Image}`;

    // Update user's credit balance
    await userModel.findByIdAndUpdate(user._id, {
      creditBalance: user.creditBalance - 1,
    });

    res.json({
      success: true,
      message: "Image Generated",
      creditBalance: user.creditBalance - 1,
      resultImage,
    });
  } catch (error) {
    console.error("Error:", error.message);
    res.json({ success: false, message: error.message });
  }
};
