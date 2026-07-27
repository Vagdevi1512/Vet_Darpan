const { CropPlan, CropPlanItem, sequelize } = require('../models');

class CropPlanRepository {
  async createWithItems(planData, items) {
    return sequelize.transaction(async (t) => {
      const plan = await CropPlan.create(planData, { transaction: t });
      if (items.length) {
        await CropPlanItem.bulkCreate(
          items.map((it) => ({ ...it, crop_plan_id: plan.id })),
          { transaction: t }
        );
      }
      return plan;
    });
  }

  findById(id) {
    return CropPlan.findByPk(id, { include: [{ model: CropPlanItem, as: 'items' }] });
  }

  async list({ userMobile, scopeAll, offset = 0, limit = 10 }) {
    const where = scopeAll ? {} : { user_mobile: userMobile };
    const { rows, count } = await CropPlan.findAndCountAll({
      where,
      offset,
      limit,
      order: [['createdAt', 'DESC']],
    });
    return { rows, count };
  }

  countAll() {
    return CropPlan.count();
  }
}

module.exports = new CropPlanRepository();
