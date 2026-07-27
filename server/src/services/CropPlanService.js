const CropPlanRepository = require('../repositories/CropPlanRepository');
const bus = require('../events/ApplicationEventBus');
const ApiError = require('../utils/ApiError');

class CropPlanService {
  async save(userMobile, { season, state, district, gap, items }) {
    const planData = {
      user_mobile: userMobile,
      season,
      state,
      district: district || null,
      nutritional_gaps_addressed: gap,
    };
    const planItems = (items || []).map((it) => ({
      crop_id: it.crop_id,
      crop_name: it.crop_name,
      sowing_date: it.sowing_date || null,
      harvest_date: it.harvest_date || null,
      area_ha: it.area_ha || null,
    }));
    const plan = await CropPlanRepository.createWithItems(planData, planItems);

    bus.emit('CROP_RECOMMENDATION_GENERATED', {
      user_mobile: userMobile,
      region: state || null,
      reference_id: plan.id,
      metadata: { season },
    });

    return plan.id;
  }

  async get(id) {
    const plan = await CropPlanRepository.findById(id);
    if (!plan) throw new ApiError(404, 'PLAN_NOT_FOUND', 'Crop plan not found.');
    return plan;
  }

  async list({ userMobile, scopeAll, page = 1, limit = 10 }) {
    const offset = (page - 1) * limit;
    const { rows, count } = await CropPlanRepository.list({ userMobile, scopeAll, offset, limit });
    return { plans: rows, total: count, page: Number(page), limit: Number(limit) };
  }
}

module.exports = new CropPlanService();
