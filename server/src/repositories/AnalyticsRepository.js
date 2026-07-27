const { AnalyticsEvent } = require('../models');
const { Op } = require('sequelize');

class AnalyticsRepository {
  record(event) {
    return AnalyticsEvent.create(event);
  }

  async findInRange({ userMobile, region, from, to }) {
    const where = {};
    if (userMobile) where.user_mobile = userMobile;
    if (region && region !== 'all') where.region = region;
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt[Op.gte] = new Date(from);
      if (to) where.createdAt[Op.lte] = new Date(to);
    }
    return AnalyticsEvent.findAll({ where, order: [['createdAt', 'ASC']] });
  }
}

module.exports = new AnalyticsRepository();
