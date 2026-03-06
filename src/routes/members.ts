import { Router } from "express";
import type { Request, Response } from "express";
import { readMembers, writeMembers } from "../fileoperations";
import fs from "fs/promises";
import type { Member } from "../types";
import { randomUUID } from "crypto";
import { body, validationResult } from "express-validator";
import { validate } from "../validators";

export const membersRouter = Router();
//GET request
membersRouter.get("/", async (req: Request, res: Response) => {
  try {
    // console.log("GET /members funkar!");
    const dataMembers = await readMembers();
    res.json(dataMembers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not read members" });
  }
});

//Valderingsregler
const memberValidation = [
  body("name").exists().isString().withMessage("Please enter a name."),
  body("category")
    .isIn(["Frontend-dev", "Backend-dev", "Design", "Marketing"])
    .withMessage("Category must be selected."),
];

//POST request
membersRouter.post(
  "/",
  validate(memberValidation),
  async (req: Request, res: Response) => {
    try {
      const isValid = validationResult(req).isEmpty();

      if (!isValid) {
        return res.status(400).json({
          message: "Invalid data",
          errors: validationResult(req).array(),
        });
      }

      const { name, category } = req.body;
      const members = await readMembers();
    // console.log(req.body);
      const newMember: Member = {
        id: randomUUID(),
        name,
        category,
      };

      members.push(newMember);

      await writeMembers(members);
      res.status(201).json(newMember);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error - Could not add member" });
    }
  },
);
