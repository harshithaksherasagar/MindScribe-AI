const axios = require("axios");
const Note = require("../models/Note");

exports.summarizeNote = async (req, res) => {
  try {
    const { id } = req.params;

    const note = await Note.findById(id);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }
    note.content = note.content + " "; // 🔥 forces fresh AI output


    // 🔥 FORCE fresh summary
    note.summary = "";
    await note.save();

    const response = await axios.post(
      "https://router.huggingface.co/hf-inference/models/facebook/bart-large-cnn",
      {
        inputs: note.content,
        parameters: {
          max_length: 120,
          min_length: 40,
          do_sample: true   // ⭐ IMPORTANT (forces variation)
        }
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const summaryText =
      response.data?.[0]?.summary_text || "Could not generate summary";

    note.summary = summaryText;
    await note.save();

    res.json({
      success: true,
      note
    });
  } catch (error) {
    console.error("AI SUMMARY ERROR:", error.response?.data || error.message);
    res.status(500).json({ message: "AI summary failed" });
  }
};
