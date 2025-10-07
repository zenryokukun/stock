/**
 * 実行日（定数） YYYY-MM-DD
 */
const now = new Date();
const year = String(now.getFullYear());
const month = String(now.getMonth() + 1).padStart(2, '0');
const date = String(now.getDate()).padStart(2, '0');
const EXEC_DATE = `${year}-${month}-${date}`;

export default EXEC_DATE;