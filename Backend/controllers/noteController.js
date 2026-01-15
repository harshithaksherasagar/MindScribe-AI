const Note = require('../models/Note');

// @desc    Get all notes for the logged-in user
// @route   GET /api/notes
// @access  Private
const getNotes = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const notes = await Note.find({ user: userId }).sort({ createdAt: -1 });

    return res.json({ success: true, notes });
  } catch (error) {
    console.error('getNotes error:', error);
    return res.status(500).json({ success: false, message: 'Error fetching notes' });
  }
};

// @desc    Create a new note
// @route   POST /api/notes
// @access  Private
const createNote = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const { title, content, category, tags, summary } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Please add title and content' });
    }

    const note = await Note.create({
      title,
      content,
      category: category || 'general',
      summary: summary || '',
      tags: tags || [],
      user: userId
    });

    return res.status(201).json({ success: true, note });
  } catch (error) {
    console.error('createNote error:', error);
    return res.status(500).json({ success: false, message: 'Error creating note' });
  }
};

// @desc    Get a single note
// @route   GET /api/notes/:id
// @access  Private
const getNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    const userId = req.user?._id?.toString() || req.user?.id?.toString();

    if (!note || note.user.toString() !== userId) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    return res.json({ success: true, note });
  } catch (error) {
    console.error('getNote error:', error);
    return res.status(500).json({ success: false, message: 'Error fetching note' });
  }
};

// @desc    Update a note
// @route   PUT /api/notes/:id
// @access  Private
const updateNote = async (req, res) => {
  try {
    const userId = req.user?._id?.toString() || req.user?.id?.toString();
    const note = await Note.findById(req.params.id);

    if (!note || note.user.toString() !== userId) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    // Build safe update object
    const updateFields = {};

    if (typeof req.body.title === "string") updateFields.title = req.body.title;
    if (typeof req.body.content === "string") updateFields.content = req.body.content;
    if (typeof req.body.category === "string") updateFields.category = req.body.category;

    if (Array.isArray(req.body.tags)) updateFields.tags = req.body.tags;
    if (typeof req.body.summary === "string") updateFields.summary = req.body.summary;

    const updatedNote = await Note.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true }
    );

    return res.json({ success: true, note: updatedNote });
  } catch (error) {
    console.error('updateNote error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error updating note'
    });
  }
};

// @desc    Delete a note
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    const userId = req.user?._id?.toString() || req.user?.id?.toString();

    if (!note || note.user.toString() !== userId) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    await note.deleteOne();
    return res.json({ success: true, message: 'Note removed' });
  } catch (error) {
    console.error('deleteNote error:', error);
    return res.status(500).json({ success: false, message: 'Error deleting note' });
  }
};

module.exports = {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote
};
