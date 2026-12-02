import express from "express";
import { PrismaClient } from "@prisma/client";
import cors from "cors";

const prisma = new PrismaClient();
const app = express();

app.use(cors());

app.use(express.json());

app.get("/api/issues", async (req, res) => {
  try {
    const { status } = req.query;

    const queryOptions = {};

    // Add status filter if provided
    if (status) {
      queryOptions.where = {
        status: status,
      };
    }

    const issues = await prisma.issue.findMany(queryOptions);
    res.json(issues);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/createIssues", async (req, res) => {
  const { title, description, status } = req.body;

  // Validate status
  const validStatuses = ["open", "closed", "in-progress"];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({
      error: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
    });
  }

  try {
    const user = await prisma.issue.create({
      data: {
        title,
        description,
        status,
      },
    });
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/updateIssue/:id", async (req, res) => {
  const { id } = req.params;
  const { title, description, status } = req.body;
  try {
    const updatedIssue = await prisma.issue.update({
      where: { id: parseInt(id) },
      data: {
        title,
        description,
        status,
      },
    });
    res.json(updatedIssue);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/deleteIssues/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const deletedIssue = await prisma.issue.delete({
      where: { id: parseInt(id) },
    });
    res.json(deletedIssue);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3010;
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`),
);
