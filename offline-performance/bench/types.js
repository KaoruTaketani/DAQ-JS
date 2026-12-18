/**
 * @typedef {object} Context passed to every variant
 * @property {string} edrPath event file to read (synthetic unless --edr is given)
 * @property {number} edrSizeInBytes
 * @property {string} dataDir scratch folder for files a variant writes
 * @property {number} ioSizeInMegabytes size of the buffers the write suite writes
 */

/**
 * @typedef {object} Variant one implementation being compared
 * @property {string} name
 * @property {string} description
 * @property {(context: Context) => Promise<unknown>} run returns a JSON-serializable
 *   result; all variants of a suite must return the same result (checked by the runner)
 */

/**
 * @typedef {object} Suite
 * @property {string} name
 * @property {string} description
 * @property {string} origin the scratch scripts this suite replaces
 * @property {'edr' | 'write'} input 'edr': the variants read the event file;
 *   'write': they write ioSizeInMegabytes (throughput is reported for both)
 * @property {Variant[]} variants
 */

export { }
