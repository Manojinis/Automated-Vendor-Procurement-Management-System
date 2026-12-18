import Material from '../models/Material.js';

export const getMaterials = async (req, res) => {
  try {
    const materials = await Material.find().sort({ category: 1, materialName: 1 });
    res.json(materials);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching materials', error: err.message });
  }
};

export const createMaterial = async (req, res) => {
  try {
    const material = new Material(req.body);
    const savedMaterial = await material.save();
    res.status(201).json(savedMaterial);
  } catch (err) {
    res.status(400).json({ message: 'Error creating material', error: err.message });
  }
};

export const updateMaterial = async (req, res) => {
  try {
    const updatedMaterial = await Material.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedMaterial) return res.status(404).json({ message: 'Material not found' });
    res.json(updatedMaterial);
  } catch (err) {
    res.status(400).json({ message: 'Error updating material', error: err.message });
  }
};

export const deleteMaterial = async (req, res) => {
  try {
    const deletedMaterial = await Material.findByIdAndDelete(req.params.id);
    if (!deletedMaterial) return res.status(404).json({ message: 'Material not found' });
    res.json({ message: 'Material deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting material', error: err.message });
  }
};
