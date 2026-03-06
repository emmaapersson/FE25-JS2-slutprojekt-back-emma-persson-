"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.membersRouter = void 0;
const express_1 = require("express");
const fileoperations_1 = require("../fileoperations");
const crypto_1 = require("crypto");
const express_validator_1 = require("express-validator");
const validators_1 = require("../validators");
exports.membersRouter = (0, express_1.Router)();
//GET request
exports.membersRouter.get("/", async (req, res) => {
    try {
        // console.log("GET /members funkar!");
        const dataMembers = await (0, fileoperations_1.readMembers)();
        res.json(dataMembers);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Could not read members" });
    }
});
//Valderingsregler
const memberValidation = [
    (0, express_validator_1.body)("name").exists().isString().withMessage("Please enter a name."),
    (0, express_validator_1.body)("category")
        .isIn(["Frontend-dev", "Backend-dev", "Design", "Marketing"])
        .withMessage("Category must be selected."),
];
//POST request
exports.membersRouter.post("/", (0, validators_1.validate)(memberValidation), async (req, res) => {
    try {
        const isValid = (0, express_validator_1.validationResult)(req).isEmpty();
        if (!isValid) {
            return res.status(400).json({
                message: "Invalid data",
                errors: (0, express_validator_1.validationResult)(req).array(),
            });
        }
        const { name, category } = req.body;
        const members = await (0, fileoperations_1.readMembers)();
        // console.log(req.body);
        const newMember = {
            id: (0, crypto_1.randomUUID)(),
            name,
            category,
        };
        members.push(newMember);
        await (0, fileoperations_1.writeMembers)(members);
        res.status(201).json(newMember);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error - Could not add member" });
    }
});
