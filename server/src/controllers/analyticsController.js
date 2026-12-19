const Pet = require('../models/Pet');

const speciesValues = Pet.schema.path('species').enumValues;

async function getAnalyticsSummary(req, res, next) {
  try {
    const groups = await Pet.aggregate([
      { $match: { species: { $in: speciesValues } } },
      {
        $group: {
          _id: '$species',
          total: { $sum: 1 },
          urgent: { $sum: { $cond: [{ $eq: ['$urgent', true] }, 1, 0] } },
          averageAge: { $avg: '$age' },
        },
      },
    ]);

    const bySpecies = speciesValues.map((species) => {
      const group = groups.find(({ _id }) => _id === species);
      return {
        species,
        total: group?.total ?? 0,
        urgent: group?.urgent ?? 0,
        averageAge: group?.averageAge ?? null,
      };
    });

    return res.set('Cache-Control', 'no-store').json({
      total: bySpecies.reduce((sum, group) => sum + group.total, 0),
      urgent: bySpecies.reduce((sum, group) => sum + group.urgent, 0),
      bySpecies,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = getAnalyticsSummary;
