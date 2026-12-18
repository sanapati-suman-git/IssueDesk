import { User } from "../models/User.js";

export async function listMembers(request, response) {
  const members = await User.find({
    workspaceId: request.workspaceId,
    active: true
  })
    .select("_id name email role")
    .sort({ name: 1 })
    .lean();

  response.json({
    data: { members }
  });
}
