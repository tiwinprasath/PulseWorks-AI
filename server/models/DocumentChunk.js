import mongoose from "mongoose";

const documentChunkSchema = new mongoose.Schema({
  chunkId: { type: String, required: true, unique: true },
  taskId: { type: String, required: true },
  documentUrl: { type: String, required: true },
  documentName: { type: String, required: true },
  text: { type: String, required: true },
  embedding: { type: [Number], required: true },
}, { versionKey: false, timestamps: true });

export default mongoose.model("DocumentChunk", documentChunkSchema);
