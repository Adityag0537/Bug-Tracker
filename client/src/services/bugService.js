import API from "./api";

export const getBugs = (page = 1, limit = 5, status = "", search = "") => {
  return API.get(
    `/bugs?page=${page}&limit=${limit}&status=${status}&search=${search}`
  );
};

export const createBug = async (bugData) => {
  const res = await API.post("/bugs", bugData);
  return res.data;
};

export const deleteBug = async (id) => {
  const res = await API.delete(`/bugs/${id}`);
  return res.data;
};

export const updateBugStatus = async (id, status) => {
  const res = await API.patch(`/bugs/${id}/status`, { status });
  return res.data;
};

export const assignBug = async (bugId, userId) => {
  const res = await API.post(`/bugs/${bugId}/assign`, { userId });
  return res.data;
};

export const addComment = async (bugId, text) => {
  const res = await API.post(`/bugs/${bugId}/comments`, { text });
  return res.data;
};