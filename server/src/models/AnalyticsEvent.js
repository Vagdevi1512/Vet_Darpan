const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AnalyticsEvent = sequelize.define(
  'AnalyticsEvent',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    event_type: {
      type: DataTypes.ENUM('FEED_PLAN_GENERATED', 'CROP_RECOMMENDATION_GENERATED'),
      allowNull: false,
    },
    user_mobile: { type: DataTypes.STRING(15), allowNull: false },
    region: { type: DataTypes.STRING, allowNull: true },
    reference_id: { type: DataTypes.INTEGER, allowNull: true },
    metadata: { type: DataTypes.JSON, allowNull: true },
  },
  {
    tableName: 'analytics_events',
    underscored: true,
  }
);

module.exports = AnalyticsEvent;
