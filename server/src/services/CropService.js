const CropRepository = require('../repositories/CropRepository');
const ApiError = require('../utils/ApiError');

class CropService {
  list(active) {
    return CropRepository.listActive(active === undefined ? true : active === 'true');
  }

  async get(id) {
    const crop = await CropRepository.findById(id);
    if (!crop) throw new ApiError(404, 'CROP_NOT_FOUND', 'Crop not found.');
    return crop;
  }

  async create({ regions, ...data }) {
    const dup = await CropRepository.findByNameCaseInsensitive(data.crop_name);
    if (dup) throw new ApiError(409, 'DUPLICATE_NAME', 'A crop with this name already exists.');
    return CropRepository.create({ ...data, active: true }, regions || []);
  }

  async update(id, { regions, ...data }) {
    const existing = await CropRepository.findById(id);
    if (!existing) throw new ApiError(404, 'CROP_NOT_FOUND', 'Crop not found.');
    if (data.crop_name && data.crop_name.toLowerCase() !== existing.crop_name.toLowerCase()) {
      const dup = await CropRepository.findByNameCaseInsensitive(data.crop_name, id);
      if (dup) throw new ApiError(409, 'DUPLICATE_NAME', 'A crop with this name already exists.');
    }
    return CropRepository.update(id, data, regions);
  }

  async deactivate(id) {
    const existing = await CropRepository.findById(id);
    if (!existing) throw new ApiError(404, 'CROP_NOT_FOUND', 'Crop not found.');
    await CropRepository.deactivate(id);
    return { message: 'Crop deactivated.' };
  }
}

module.exports = new CropService();
