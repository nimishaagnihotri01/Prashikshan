export const normalizeInstitute = (value) =>
  String(value || "").trim().toLowerCase();

export const getInstituteName = (record) => record?.institute || record?.college || "";

export const instituteMatches = (left, right) => {
  const normalizedLeft = normalizeInstitute(left);
  const normalizedRight = normalizeInstitute(right);

  return Boolean(normalizedLeft && normalizedRight && normalizedLeft === normalizedRight);
};

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const instituteMatchQuery = (value) => {
  const institute = String(value || "").trim();

  if (!institute) {
    return { _id: { $exists: false } };
  }

  const regex = new RegExp(`^\\s*${escapeRegex(institute)}\\s*$`, "i");

  return {
    $or: [{ institute: regex }, { college: regex }],
  };
};
