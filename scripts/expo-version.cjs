module.exports.readVersion = function (contents) {
  return JSON.parse(contents).expo.version;
};

module.exports.writeVersion = function (contents, version) {
  return contents.replace(/("version"\s*:\s*")[^"]+(")/, `$1${version}$2`);
};
