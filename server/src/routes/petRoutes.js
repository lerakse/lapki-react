const express = require('express');
const { getPets, getPetById, createPet, updatePet, deletePet } = require('../controllers/petController');
const validatePetInput = require('../middleware/validatePetInput');

const router = express.Router();

router.get('/', getPets);
router.get('/:id', getPetById);
router.post('/', validatePetInput, createPet);
router.put('/:id', validatePetInput, updatePet);
router.delete('/:id', deletePet);

module.exports = router;
