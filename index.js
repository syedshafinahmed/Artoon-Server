const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 5000;
require("dotenv").config();

app.use(cors());
app.use(express.json());

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@zyra.l75hwjs.mongodb.net/?appName=Zyra`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();

    const db = client.db("art-db");
    const artsCollection = db.collection("arts");

    app.get("/arts", async (req, res) => {
      try {
        const { artist } = req.query;

        let filter = {};
        if (artist) {
          filter.artist = { $regex: new RegExp(`^${artist.trim()}$`, "i") };
        }

        const arts = await artsCollection.find(filter).toArray();
        res.status(200).json(arts);
      } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to fetch arts", error: err });
      }
    });

    // get arts by id
    app.get("/arts/:id", async (req, res) => {
      const id = req.params.id;
      const art = await artsCollection.findOne({ _id: new ObjectId(id) });
      if (!art) {
        return res.status(404).send({ message: "Art not found!" });
      }
      res.send(art);
    });

    // add arts
    app.post("/arts", async (req, res) => {
      try {
        const newArt = req.body;
        const result = await artsCollection.insertOne(newArt);
        res
          .status(201)
          .send({ message: "Art added successfully", id: result.insertedId });
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: "Failed to add art" });
      }
    });

    // Delete an art by ID
    app.delete("/arts/:id", async (req, res) => {
      try {
        const { id } = req.params;
        const result = await artsCollection.deleteOne({
          _id: new ObjectId(id),
        });

        if (result.deletedCount === 0) {
          return res.status(404).json({ message: "Art not found!" });
        }

        res.status(200).json({ message: "Art deleted successfully" });
      } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to delete art", error: err });
      }
    });

    // update art by ID
    app.put("/arts/:id", async (req, res) => {
      try {
        const id = req.params.id;

        const { _id, ...updatedArt } = req.body;

        const result = await artsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: updatedArt }
        );

        if (result.matchedCount === 0) {
          return res.status(404).send({ message: "Art not found!" });
        }

        res.status(200).json({
          message: "Art updated successfully",
          result,
        });
      } catch (error) {
        console.error("Update Error:", error);
        res.status(500).json({
          message: "Failed to update art",
          error: error.message,
        });
      }
    });

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
