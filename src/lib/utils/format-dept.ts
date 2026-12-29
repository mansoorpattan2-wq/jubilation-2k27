/**
 * Formats internal database department codes into official display labels.
 * Keeps `CSE_IT_MCA` stable as the DB key while displaying `CSE / IT / ET / MCA`.
 */
export function formatDepartmentCode(code: string, separator = " / "): string {
  if (code === "CSE_IT_MCA") {
    return ["CSE", "IT", "ET", "MCA"].join(separator);
  }
  return code.replaceAll("_", separator);
}

export function formatDepartmentName(name: string, code?: string): string {
  if (code === "CSE_IT_MCA" || name === "CSE, IT & MCA") {
    return "CSE, IT, ET & MCA";
  }
  return name;
}
