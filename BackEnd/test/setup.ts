export default async function setup() {
  process.env.JWT_SECRET ??= "test-secret";
}
