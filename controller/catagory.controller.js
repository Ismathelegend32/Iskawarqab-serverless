const { CatagoryModel } = require("../models/catagory.service");

// Get categories
const Get = async (req, res) => {
  try {
    const category = await CatagoryModel.find()
      .populate('userId', 'name email avatarUrl')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      status: true,
      message: "Catagory retrieved successfully",
      data: category,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Cillad ayaa dhacday",
      error: error.message,
    });
  }
};

// Create category
const Post = async (req, res) => {
  try {
    const { cat_name, amount, type, userId } = req.body;
    const newCatagory = await CatagoryModel.create({ cat_name, amount, type, userId });
    res.status(201).json({
      status: true,
      message: "Catagory si guul leh ayaa loo sameyay",
      data: newCatagory,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Cillad ayaa dhacday",
      error: error.message,
    });
  }
};

// Update category
const Put = async (req, res) => {
  try {
    const id = req.params.id;
    const { cat_name, amount, type, userId } = req.body;
    const updateCat = await CatagoryModel.findByIdAndUpdate(
      id,
      { cat_name, amount, type, userId },
      { new: true }
    );
    if (!updateCat) {
      return res.status(404).json({
        status: false,
        message: "Catagory lama helin",
      });
    }
    return res.status(200).json({
      status: true,
      message: "Catagory si guul leh ayaa loo cusbooneysiiyay",
      data: updateCat,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Cillad ayaa dhacday markii catagory la cusbooneysiinayay",
      error: error.message,
    });
  }
};

// Delete category
const Delete = async (req, res) => {
  try {
    const id = req.params.id;
    const deletedCat = await CatagoryModel.findByIdAndDelete(id);
    if (!deletedCat) {
      return res.status(404).json({ status: false, message: "Catagory lama helin" });
    }
    res.status(200).json({ status: true, message: "Catagory waa la tirtiray" });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

module.exports = {
  Get,
  Post,
  Put,
  Delete,
};
