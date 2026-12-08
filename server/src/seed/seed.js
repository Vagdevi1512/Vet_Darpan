/**
 * Database initialization / seed helper.
 * When running with Docker Compose, the database is automatically initialized from docker/init.sql.
 * This helper provides fallback execution of docker/init.sql if tables are empty, and keeps
 * milk_yield_levels and translations synchronized with server/data JSON files.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const ensureDatabase = require('../config/ensureDatabase');
const { initDb, sequelize, IcarRequirement } = require('../models');
const { milkYieldLevelsSeed } = require('../config/breedYields');

const DEMO_USERS = [
  { mobile_number: '+919999900001', name: 'Admin', role: 'ADMIN', password: 'Admin@12345', state: 'Telangana', district: 'Hyderabad' },
  { mobile_number: '+919999900002', name: 'Veterinary Expert', role: 'VET_EXPERT', password: 'VetExpert@123', state: 'Telangana', district: 'Hyderabad' },
  { mobile_number: '+919999900003', name: 'Demo Farmer', role: 'FARMER', password: 'Farmer@123', state: 'Telangana', district: 'Karimnagar' },
];

async function syncMilkYieldLevelsFromSettings() {
  try {
    const [cols] = await sequelize.query("SHOW COLUMNS FROM milk_yield_levels LIKE 'breed_group'");
    if (!cols.length) {
      await sequelize.query(
        "ALTER TABLE milk_yield_levels ADD COLUMN breed_group VARCHAR(64) NOT NULL DEFAULT 'DEFAULT' AFTER animal_type"
      );
    }

    const [oldIdx] = await sequelize.query(
      "SHOW INDEX FROM milk_yield_levels WHERE Key_name = 'milk_yield_levels_animal_type_level'"
    );
    if (oldIdx.length) {
      await sequelize.query('ALTER TABLE milk_yield_levels DROP INDEX milk_yield_levels_animal_type_level');
    }

    const [newIdx] = await sequelize.query(
      "SHOW INDEX FROM milk_yield_levels WHERE Key_name = 'milk_yield_levels_animal_breed_level'"
    );
    if (!newIdx.length) {
      await sequelize.query(
        'ALTER TABLE milk_yield_levels ADD UNIQUE KEY milk_yield_levels_animal_breed_level (animal_type, breed_group, level)'
      );
    }

    await sequelize.query("DELETE FROM milk_yield_levels WHERE breed_group = 'DEFAULT'");

    for (const row of milkYieldLevelsSeed) {
      await sequelize.query(
        `INSERT INTO milk_yield_levels
           (animal_type, breed_group, level, min_l, max_l, concentrate_min_pct, concentrate_max_pct, created_at, updated_at)
         VALUES
           (:animal_type, :breed_group, :level, :min_l, :max_l, :concentrate_min_pct, :concentrate_max_pct, NOW(), NOW())
         ON DUPLICATE KEY UPDATE
           min_l = VALUES(min_l),
           max_l = VALUES(max_l),
           concentrate_min_pct = VALUES(concentrate_min_pct),
           concentrate_max_pct = VALUES(concentrate_max_pct),
           updated_at = NOW()`,
        { replacements: row }
      );
    }
    console.log(`[seed] Synced ${milkYieldLevelsSeed.length} breed-wise milk_yield_levels rows from server/data/nutrition_settings.json.`);
  } catch (err) {
    console.warn('[seed] Could not sync milk_yield_levels:', err.message);
  }
}

async function syncTranslationsFromDataJson() {
  const translationsJsonPath = path.resolve(__dirname, '../../data/translations.json');
  if (!fs.existsSync(translationsJsonPath)) {
    return;
  }
  try {
    const raw = fs.readFileSync(translationsJsonPath, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.translations) return;

    const enMap = parsed.translations.en || {};
    const teMap = parsed.translations.te || {};
    const allKeys = Array.from(new Set([...Object.keys(enMap), ...Object.keys(teMap)]));

    for (const key of allKeys) {
      await sequelize.query(
        `INSERT INTO translations (\`key\`, \`category\`, \`en\`, \`te\`, \`created_at\`, \`updated_at\`)
         VALUES (:key, 'general', :en, :te, NOW(), NOW())
         ON DUPLICATE KEY UPDATE
           \`en\` = COALESCE(VALUES(\`en\`), \`en\`),
           \`te\` = COALESCE(VALUES(\`te\`), \`te\`),
           \`updated_at\` = NOW()`,
        {
          replacements: {
            key,
            en: enMap[key] || '',
            te: teMap[key] || '',
          },
        }
      );
    }
    console.log(`[seed] Synced ${allKeys.length} translations from server/data/translations.json into MySQL.`);
  } catch (err) {
    console.warn('[seed] Could not sync translations from data/translations.json:', err.message);
  }
}

async function seedIfEmpty() {
  try {
    const count = await IcarRequirement.count();
    if (count > 0) {
      console.log(`[seed] Database already initialized in Docker with ${count} ICAR baseline rows.`);
      await syncMilkYieldLevelsFromSettings();
      await syncTranslationsFromDataJson();
      return;
    }
  } catch (err) {
    /* table might not exist yet */
  }

  const initSqlPath = path.resolve(__dirname, '../../../docker/init.sql');
  if (fs.existsSync(initSqlPath)) {
    console.log('[seed] Populating database from docker/init.sql...');
    const rawSql = fs.readFileSync(initSqlPath, 'utf-8');
    // Execute SQL dump
    await sequelize.query(rawSql);
    console.log('[seed] Database successfully initialized from docker/init.sql.');
  } else {
    console.log('[seed] No init.sql found; relying on Docker volume persistence.');
  }

  await syncMilkYieldLevelsFromSettings();
  await syncTranslationsFromDataJson();
}

if (require.main === module) {
  ensureDatabase()
    .then(initDb)
    .then(seedIfEmpty)
    .then(() => process.exit(0))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}

module.exports = { seedIfEmpty, syncMilkYieldLevelsFromSettings, DEMO_USERS };
