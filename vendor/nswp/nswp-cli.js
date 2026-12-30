#!/usr/bin/env node
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod2) => function __require() {
  try {
    return mod2 || (0, cb[__getOwnPropNames(cb)[0]])((mod2 = { exports: {} }).exports, mod2), mod2.exports;
  } catch (e) {
    throw mod2 = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod2, isNodeMode, target) => (target = mod2 != null ? __create(__getProtoOf(mod2)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod2 || !mod2.__esModule ? __defProp(target, "default", { value: mod2, enumerable: true }) : target,
  mod2
));

// node_modules/tldts/dist/cjs/index.js
var require_cjs = __commonJS({
  "node_modules/tldts/dist/cjs/index.js"(exports) {
    "use strict";
    function shareSameDomainSuffix(hostname, vhost) {
      if (hostname.endsWith(vhost)) {
        return hostname.length === vhost.length || hostname[hostname.length - vhost.length - 1] === ".";
      }
      return false;
    }
    function extractDomainWithSuffix(hostname, publicSuffix) {
      const publicSuffixIndex = hostname.length - publicSuffix.length - 2;
      const lastDotBeforeSuffixIndex = hostname.lastIndexOf(".", publicSuffixIndex);
      if (lastDotBeforeSuffixIndex === -1) {
        return hostname;
      }
      return hostname.slice(lastDotBeforeSuffixIndex + 1);
    }
    function getDomain$1(suffix, hostname, options) {
      if (options.validHosts !== null) {
        const validHosts = options.validHosts;
        for (const vhost of validHosts) {
          if (
            /*@__INLINE__*/
            shareSameDomainSuffix(hostname, vhost)
          ) {
            return vhost;
          }
        }
      }
      let numberOfLeadingDots = 0;
      if (hostname.startsWith(".")) {
        while (numberOfLeadingDots < hostname.length && hostname[numberOfLeadingDots] === ".") {
          numberOfLeadingDots += 1;
        }
      }
      if (suffix.length === hostname.length - numberOfLeadingDots) {
        return null;
      }
      return (
        /*@__INLINE__*/
        extractDomainWithSuffix(hostname, suffix)
      );
    }
    function getDomainWithoutSuffix$1(domain, suffix) {
      return domain.slice(0, -suffix.length - 1);
    }
    var CONTROL_CHARS = /[\t\n\r]/g;
    var extractedHostnameValidated = false;
    function isValidHostnameChar(code) {
      return code >= 97 && code <= 122 || // a-z
      code >= 48 && code <= 57 || // 0-9
      code > 127 || // non-ASCII (accepted, not punycode-checked)
      code >= 65 && code <= 90 || // A-Z (becomes valid once lowercased)
      code === 45 || // '-'
      code === 95;
    }
    function getSpecialScheme(url, schemeStart, colonIndex) {
      const length = colonIndex - schemeStart;
      const c0 = url.charCodeAt(schemeStart) | 32;
      if (length === 2) {
        return c0 === 119 && (url.charCodeAt(schemeStart + 1) | 32) === 115 ? 1 : 0;
      } else if (length === 3) {
        const c1 = url.charCodeAt(schemeStart + 1) | 32;
        const c2 = url.charCodeAt(schemeStart + 2) | 32;
        if (c0 === 119 && c1 === 115 && c2 === 115)
          return 1;
        if (c0 === 102 && c1 === 116 && c2 === 112)
          return 1;
        return 0;
      } else if (length === 4) {
        const c1 = url.charCodeAt(schemeStart + 1) | 32;
        const c2 = url.charCodeAt(schemeStart + 2) | 32;
        const c3 = url.charCodeAt(schemeStart + 3) | 32;
        if (c0 === 104 && c1 === 116 && c2 === 116 && c3 === 112)
          return 1;
        if (c0 === 102 && c1 === 105 && c2 === 108 && c3 === 101)
          return 2;
        return 0;
      } else if (length === 5) {
        return c0 === 104 && (url.charCodeAt(schemeStart + 1) | 32) === 116 && (url.charCodeAt(schemeStart + 2) | 32) === 116 && (url.charCodeAt(schemeStart + 3) | 32) === 112 && (url.charCodeAt(schemeStart + 4) | 32) === 115 ? 1 : 0;
      }
      return 0;
    }
    function extractHostname(url, urlIsValidHostname, validate = false) {
      let start = 0;
      let end = url.length;
      let hasUpper = false;
      let isSpecial = true;
      extractedHostnameValidated = false;
      if (!urlIsValidHostname) {
        while (start < url.length && url.charCodeAt(start) <= 32) {
          start += 1;
        }
        if (url.charCodeAt(start + 4) === 58 && (url.charCodeAt(start) | 32) === 100 && (url.charCodeAt(start + 1) | 32) === 97 && (url.charCodeAt(start + 2) | 32) === 116 && (url.charCodeAt(start + 3) | 32) === 97 || url.charCodeAt(start + 10) === 58 && (url.charCodeAt(start) | 32) === 106 && (url.charCodeAt(start + 1) | 32) === 97 && (url.charCodeAt(start + 2) | 32) === 118 && (url.charCodeAt(start + 3) | 32) === 97 && (url.charCodeAt(start + 4) | 32) === 115 && (url.charCodeAt(start + 5) | 32) === 99 && (url.charCodeAt(start + 6) | 32) === 114 && (url.charCodeAt(start + 7) | 32) === 105 && (url.charCodeAt(start + 8) | 32) === 112 && (url.charCodeAt(start + 9) | 32) === 116) {
          return null;
        }
        while (end > start + 1 && url.charCodeAt(end - 1) <= 32) {
          end -= 1;
        }
        if ((url.charCodeAt(start) === 47 || url.charCodeAt(start) === 92) && (url.charCodeAt(start + 1) === 47 || url.charCodeAt(start + 1) === 92)) {
          start += 2;
        } else {
          let indexOfProtocol = url.indexOf(":/", start);
          if (indexOfProtocol !== -1) {
            const special = getSpecialScheme(url, start, indexOfProtocol);
            if (special === 1) {
              start = indexOfProtocol + 2;
              while (url.charCodeAt(start) === 47 || url.charCodeAt(start) === 92) {
                start += 1;
              }
            } else if (special === 2) {
              start = indexOfProtocol + 1;
              let slashes = 0;
              while ((url.charCodeAt(start) === 47 || url.charCodeAt(start) === 92) && slashes < 2) {
                start += 1;
                slashes += 1;
              }
              if (slashes < 2) {
                return null;
              }
            } else {
              for (let i = start; i < indexOfProtocol; i += 1) {
                const code = url.charCodeAt(i);
                if (!((code | 32) >= 97 && (code | 32) <= 122 || // [a-zA-Z] (fold letters only)
                code >= 48 && code <= 57 || // [0, 9]
                code === 46 || // '.'
                code === 45 || // '-'
                code === 43)) {
                  if (code === 9 || code === 10 || code === 13) {
                    return extractHostname(url.replace(CONTROL_CHARS, ""), urlIsValidHostname, validate);
                  }
                  for (let j = i; j < indexOfProtocol; j += 1) {
                    const c = url.charCodeAt(j);
                    if (c === 47 || c === 92 || c === 63 || c === 35) {
                      indexOfProtocol = -1;
                      break;
                    }
                  }
                  if (indexOfProtocol !== -1) {
                    return null;
                  }
                  break;
                }
              }
              if (indexOfProtocol !== -1) {
                if (url.charCodeAt(indexOfProtocol + 2) === 47) {
                  isSpecial = false;
                  start = indexOfProtocol + 3;
                } else {
                  return null;
                }
              }
            }
          }
          if (indexOfProtocol === -1 && url.charCodeAt(start) !== 91) {
            let indexOfColon = -1;
            for (let i = start; i < end; i += 1) {
              const code = url.charCodeAt(i);
              if (code === 9 || code === 10 || code === 13) {
                return extractHostname(url.replace(CONTROL_CHARS, ""), urlIsValidHostname, validate);
              }
              if (code === 58) {
                indexOfColon = i;
                break;
              }
              if (code === 47 || code === 92 || code === 63 || code === 35) {
                break;
              }
            }
            if (indexOfColon !== -1) {
              let hasIdentifier = false;
              for (let i = indexOfColon + 1; i < end; i += 1) {
                const code = url.charCodeAt(i);
                if (code === 47 || code === 92 || code === 63 || code === 35) {
                  break;
                }
                if (code === 64) {
                  hasIdentifier = true;
                  break;
                }
              }
              if (!hasIdentifier) {
                let allDigits = true;
                let i = indexOfColon + 1;
                for (; i < end; i += 1) {
                  const code = url.charCodeAt(i);
                  if (code === 47 || code === 92 || code === 63 || code === 35) {
                    break;
                  }
                  if (code < 48 || code > 57) {
                    allDigits = false;
                    break;
                  }
                }
                if (i === indexOfColon + 1) {
                  allDigits = false;
                }
                if (!allDigits) {
                  const special = getSpecialScheme(url, start, indexOfColon);
                  if (special === 0) {
                    let isBareIpv6 = false;
                    for (let j = indexOfColon + 1; j < end; j += 1) {
                      const code = url.charCodeAt(j);
                      if (code === 47 || code === 92 || code === 63 || code === 35) {
                        break;
                      }
                      if (code === 58) {
                        isBareIpv6 = true;
                        break;
                      }
                    }
                    if (!isBareIpv6) {
                      return null;
                    }
                  } else {
                    start = indexOfColon + 1;
                    if (special === 2) {
                      let slashes = 0;
                      while ((url.charCodeAt(start) === 47 || url.charCodeAt(start) === 92) && slashes < 2) {
                        start += 1;
                        slashes += 1;
                      }
                      if (slashes < 2) {
                        return null;
                      }
                    } else {
                      while (url.charCodeAt(start) === 47 || url.charCodeAt(start) === 92) {
                        start += 1;
                      }
                    }
                  }
                }
              }
            }
          }
        }
        let indexOfIdentifier = -1;
        let indexOfClosingBracket = -1;
        let indexOfPort = -1;
        let indexOfFirstColon = -1;
        let hasControl = false;
        let vValid = validate;
        let vLastDot = start - 1;
        let vLastCode = -1;
        if (validate && start < end) {
          const c0 = url.charCodeAt(start);
          if (
            // Keep these parens: they scope /*@__INLINE__*/ for terser.
            // prettier-ignore
            !/*@__INLINE__*/
            (isValidHostnameChar(c0) || c0 === 46 || c0 === 95) || c0 === 45
          ) {
            vValid = false;
          }
        }
        for (let i = start; i < end; i += 1) {
          const code = url.charCodeAt(i);
          if (code < 64) {
            if (code === 47 || code === 35 || code === 63) {
              end = i;
              break;
            } else if (code === 58) {
              if (indexOfFirstColon === -1) {
                indexOfFirstColon = i;
              }
              indexOfPort = i;
            } else if (code === 9 || code === 10 || code === 13) {
              hasControl = true;
            } else if (validate) {
              if (code === 46) {
                if (i - vLastDot > 64 || vLastCode === 46 || vLastCode === 45) {
                  vValid = false;
                }
                vLastDot = i;
              } else if (code < 48 || code > 57) {
                if (code !== 45 || vLastCode === 46) {
                  vValid = false;
                }
              }
            }
          } else if (isSpecial && code === 92) {
            end = i;
            break;
          } else if (code === 64) {
            indexOfIdentifier = i;
            indexOfFirstColon = -1;
          } else if (code === 93) {
            indexOfClosingBracket = i;
          } else if (code >= 65 && code <= 90) {
            hasUpper = true;
          } else if (validate && !/*@__INLINE__*/
          isValidHostnameChar(code)) {
            vValid = false;
          }
          if (validate) {
            vLastCode = code;
          }
        }
        if (hasControl) {
          return extractHostname(url.replace(CONTROL_CHARS, ""), urlIsValidHostname, validate);
        }
        if (indexOfIdentifier !== -1 && indexOfIdentifier >= start && indexOfIdentifier < end) {
          start = indexOfIdentifier + 1;
        }
        if (url.charCodeAt(start) === 91) {
          if (indexOfClosingBracket !== -1) {
            return url.slice(start + 1, indexOfClosingBracket).toLowerCase();
          }
          return null;
        } else if (indexOfPort !== -1 && indexOfPort > start && indexOfPort < end && // A host:port has exactly one ':' in the host (so its first ':' is its
        // last); a bare, unbracketed IPv6 literal ("2a01:e35::1") has >= 2, so
        // its first ':' precedes the last. Only the former has a ':port' to trim.
        indexOfFirstColon === indexOfPort) {
          end = indexOfPort;
        }
        if (start >= end) {
          return null;
        }
        if (validate && vValid && indexOfIdentifier === -1 && indexOfPort === -1 && indexOfClosingBracket === -1 && url.charCodeAt(end - 1) !== 46 && end - start <= 255 && // total length
        end - vLastDot - 1 <= 63 && // last label length
        vLastCode !== 45) {
          extractedHostnameValidated = true;
        }
      }
      while (end > start + 1 && url.charCodeAt(end - 1) === 46) {
        end -= 1;
      }
      const hostname = start !== 0 || end !== url.length ? url.slice(start, end) : url;
      if (hasUpper) {
        return hostname.toLowerCase();
      }
      return hostname;
    }
    function isProbablyIpv4(hostname) {
      if (hostname.length < 7) {
        return false;
      }
      if (hostname.length > 15) {
        return false;
      }
      let numberOfDots = 0;
      for (let i = 0; i < hostname.length; i += 1) {
        const code = hostname.charCodeAt(i);
        if (code === 46) {
          numberOfDots += 1;
        } else if (code < 48 || code > 57) {
          return false;
        }
      }
      return numberOfDots === 3 && hostname.charCodeAt(0) !== 46 && hostname.charCodeAt(hostname.length - 1) !== 46;
    }
    function isProbablyIpv6(hostname) {
      if (hostname.length < 3) {
        return hostname === "::";
      }
      let start = hostname.startsWith("[") ? 1 : 0;
      let end = hostname.length;
      if (hostname[end - 1] === "]") {
        end -= 1;
      }
      if (end - start > 39) {
        return false;
      }
      let hasColon = false;
      for (; start < end; start += 1) {
        const code = hostname.charCodeAt(start);
        if (code === 58) {
          hasColon = true;
        } else if (!(code >= 48 && code <= 57 || // 0-9
        code >= 97 && code <= 102 || // a-f
        code >= 65 && code <= 70)) {
          return false;
        }
      }
      return hasColon;
    }
    function isIp(hostname) {
      return isProbablyIpv6(hostname) || isProbablyIpv4(hostname);
    }
    var SPECIAL_USE_DOMAINS = [
      "test",
      // RFC 6761
      "localhost",
      // RFC 6761
      "invalid",
      // RFC 6761
      "example",
      // RFC 6761
      "example.com",
      // RFC 6761
      "example.net",
      // RFC 6761
      "example.org",
      // RFC 6761
      "local",
      // RFC 6762 (mDNS)
      "onion",
      // RFC 7686 (Tor)
      "alt",
      // RFC 9476
      "home.arpa",
      // RFC 8375
      "ipv4only.arpa",
      // RFC 8880
      "resolver.arpa",
      // RFC 9462
      "service.arpa",
      // RFC 9665
      "6tisch.arpa",
      // RFC 9031
      "eap.arpa"
      // RFC 9965
    ];
    function isSpecialUse(hostname) {
      for (const name of SPECIAL_USE_DOMAINS) {
        if (hostname.endsWith(name) && (hostname.length === name.length || hostname.charCodeAt(hostname.length - name.length - 1) === 46)) {
          return true;
        }
      }
      return false;
    }
    function isValidAscii(code) {
      return code >= 97 && code <= 122 || code >= 48 && code <= 57 || code > 127;
    }
    function isValidHostname(hostname) {
      if (hostname.length > 255) {
        return false;
      }
      if (hostname.length === 0) {
        return false;
      }
      if (
        /*@__INLINE__*/
        !isValidAscii(hostname.charCodeAt(0)) && hostname.charCodeAt(0) !== 46 && // '.' (dot)
        hostname.charCodeAt(0) !== 95
      ) {
        return false;
      }
      let lastDotIndex = -1;
      let lastCharCode = -1;
      const len = hostname.length;
      for (let i = 0; i < len; i += 1) {
        const code = hostname.charCodeAt(i);
        if (code === 46) {
          if (
            // Check that previous label is < 63 bytes long (64 = 63 + '.')
            i - lastDotIndex > 64 || // Check that previous character was not already a '.'
            lastCharCode === 46 || // Check that the previous label does not end with '-' (RFC 1035 §2.3.1 LDH).
            // '_' is intentionally NOT restricted: DNS allows any octet (RFC 2181 §11) and
            // WHATWG URL does not treat '_' as a forbidden host code point.
            lastCharCode === 45
          ) {
            return false;
          }
          lastDotIndex = i;
        } else if (
          // A forbidden character in the label...
          // Keep these parens: they scope /*@__INLINE__*/ for terser.
          // prettier-ignore
          !/*@__INLINE__*/
          (isValidAscii(code) || code === 45 || code === 95) || // ...or a '-' starting a label (the byte right after a '.'). A label must
          // not begin with a hyphen (RFC 1034 §3.5 / RFC 1035 §2.3.1 LDH, as amended
          // by RFC 1123 §2.1; cf. UTS #46 CheckHyphens). The first label is covered by
          // the leading-character guard above; mirrors the trailing-'-' rule below.
          code === 45 && lastCharCode === 46
        ) {
          return false;
        }
        lastCharCode = code;
      }
      return (
        // Check that last label is shorter than 63 chars
        len - lastDotIndex - 1 <= 63 && // Check that the last character is an allowed trailing label character.
        // Since we already checked that the char is a valid hostname character,
        // we only need to check that it's different from '-'.
        lastCharCode !== 45
      );
    }
    function extraSuffixLookup(hostname, options, isException, out) {
      const suffix = out.publicSuffix;
      if (suffix === null) {
        return;
      }
      const none = hostname.length + 1;
      let exception = none;
      let exceptionIsIcann = false;
      let rule = none;
      let ruleIsIcann = false;
      const extra = options.extraSuffixes;
      for (let section = 0; section < 2; section += 1) {
        const isIcann = section === 0;
        const rules = isIcann ? options.allowIcannDomains && extra.icann : options.allowPrivateDomains && extra.private;
        if (!Array.isArray(rules)) {
          continue;
        }
        for (const r of rules) {
          if (typeof r !== "string") {
            continue;
          }
          const exceptionRule = r.startsWith("!");
          const wildcard = r.startsWith("*.");
          const body = exceptionRule ? r.slice(1) : wildcard ? r.slice(2) : r;
          if (body === "" || exceptionRule && !body.includes(".") || !shareSameDomainSuffix(hostname, body)) {
            continue;
          }
          let start = hostname.length - body.length;
          if (exceptionRule) {
            if (start < exception) {
              exception = start;
              exceptionIsIcann = isIcann;
            }
            continue;
          }
          if (wildcard && start > 1 && hostname.charCodeAt(start - 2) !== 46) {
            start = hostname.lastIndexOf(".", start - 2) + 1;
          }
          if (start < rule) {
            rule = start;
            ruleIsIcann = isIcann;
          }
        }
      }
      const suffixStart = hostname.length - suffix.length;
      const builtin = isException ? hostname.lastIndexOf(".", suffixStart - 2) + 1 : suffixStart;
      if (exception <= rule && (isException ? exception < builtin : exception <= builtin)) {
        out.publicSuffix = hostname.slice(hostname.indexOf(".", exception) + 1);
        out.isIcann = exceptionIsIcann;
        out.isPrivate = !exceptionIsIcann;
      } else if (rule < builtin || rule === builtin && !out.isIcann && !out.isPrivate) {
        out.publicSuffix = hostname.slice(rule);
        out.isIcann = ruleIsIcann;
        out.isPrivate = !ruleIsIcann;
      }
    }
    function setDefaultsImpl({ allowIcannDomains = true, allowPrivateDomains = false, detectIp = true, detectSpecialUse = false, extraSuffixes = null, extractHostname: extractHostname2 = true, mixedInputs = true, validHosts = null, validateHostname = true }) {
      return {
        allowIcannDomains,
        allowPrivateDomains,
        detectIp,
        detectSpecialUse,
        extraSuffixes,
        extractHostname: extractHostname2,
        mixedInputs,
        validHosts,
        validateHostname
      };
    }
    var DEFAULT_OPTIONS = (
      /*@__INLINE__*/
      setDefaultsImpl({})
    );
    function setDefaults(options) {
      if (options === void 0) {
        return DEFAULT_OPTIONS;
      }
      return (
        /*@__INLINE__*/
        setDefaultsImpl(options)
      );
    }
    function getSubdomain$1(hostname, domain) {
      if (domain.length === hostname.length) {
        return "";
      }
      return hostname.slice(0, -domain.length - 1);
    }
    function getEmptyResult() {
      return {
        domain: null,
        domainWithoutSuffix: null,
        hostname: null,
        isIcann: null,
        isIp: null,
        isPrivate: null,
        isSpecialUse: null,
        publicSuffix: null,
        subdomain: null
      };
    }
    function resetResult(result) {
      result.domain = null;
      result.domainWithoutSuffix = null;
      result.hostname = null;
      result.isIcann = null;
      result.isIp = null;
      result.isPrivate = null;
      result.isSpecialUse = null;
      result.publicSuffix = null;
      result.subdomain = null;
    }
    function parseImpl(url, step, suffixLookup2, partialOptions, result) {
      const options = (
        /*@__INLINE__*/
        setDefaults(partialOptions)
      );
      if (typeof url !== "string") {
        return result;
      }
      let urlIsValid = false;
      if (!options.extractHostname) {
        let end = url.length;
        while (end > 1 && url.charCodeAt(end - 1) === 46) {
          end -= 1;
        }
        result.hostname = end === url.length ? url : url.slice(0, end);
      } else if (options.mixedInputs) {
        urlIsValid = isValidHostname(url);
        result.hostname = extractHostname(url, urlIsValid, options.validateHostname);
      } else {
        result.hostname = extractHostname(url, false, options.validateHostname);
      }
      if (options.detectIp && result.hostname !== null) {
        result.isIp = isIp(result.hostname);
        if (result.isIp) {
          return result;
        }
      }
      if (options.validateHostname && options.extractHostname && result.hostname !== null && // Skip the re-scan when `url` was already validated and extractHostname
      // returned it unchanged (same reference => identical string, still valid).
      !(urlIsValid && result.hostname === url) && // Skip the re-scan when extractHostname already validated the host inline
      // (a confirmed-valid simple authority — see extract-hostname.ts).
      !extractedHostnameValidated && !isValidHostname(result.hostname)) {
        result.hostname = null;
        return result;
      }
      if (step === 0 || result.hostname === null) {
        return result;
      }
      if (step === 5 && options.detectSpecialUse) {
        result.isSpecialUse = isSpecialUse(result.hostname);
      }
      const isException = suffixLookup2(result.hostname, options, result);
      if (options.extraSuffixes !== null) {
        extraSuffixLookup(result.hostname, options, isException === true, result);
      }
      if (step === 2 || result.publicSuffix === null) {
        return result;
      }
      result.domain = getDomain$1(result.publicSuffix, result.hostname, options);
      if (step === 3 || result.domain === null) {
        return result;
      }
      result.subdomain = getSubdomain$1(result.hostname, result.domain);
      if (step === 4) {
        return result;
      }
      result.domainWithoutSuffix = getDomainWithoutSuffix$1(result.domain, result.publicSuffix);
      return result;
    }
    function fastPathLookup(hostname, options, out) {
      if (!options.allowPrivateDomains && options.allowIcannDomains && hostname.length > 3) {
        const last = hostname.length - 1;
        const c3 = hostname.charCodeAt(last);
        const c2 = hostname.charCodeAt(last - 1);
        const c1 = hostname.charCodeAt(last - 2);
        const c0 = hostname.charCodeAt(last - 3);
        if (c3 === 109 && c2 === 111 && c1 === 99 && c0 === 46) {
          out.isIcann = true;
          out.isPrivate = false;
          out.publicSuffix = "com";
          return true;
        } else if (c3 === 103 && c2 === 114 && c1 === 111 && c0 === 46) {
          out.isIcann = true;
          out.isPrivate = false;
          out.publicSuffix = "org";
          return true;
        } else if (c3 === 117 && c2 === 100 && c1 === 101 && c0 === 46) {
          out.isIcann = true;
          out.isPrivate = false;
          out.publicSuffix = "edu";
          return true;
        } else if (c3 === 118 && c2 === 111 && c1 === 103 && c0 === 46) {
          out.isIcann = true;
          out.isPrivate = false;
          out.publicSuffix = "gov";
          return true;
        } else if (c3 === 116 && c2 === 101 && c1 === 110 && c0 === 46) {
          out.isIcann = true;
          out.isPrivate = false;
          out.publicSuffix = "net";
          return true;
        } else if (c3 === 101 && c2 === 100 && c1 === 46) {
          out.isIcann = true;
          out.isPrivate = false;
          out.publicSuffix = "de";
          return true;
        }
      }
      return false;
    }
    var nodeFlags = /* @__PURE__ */ new Uint8Array([1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 0, 2, 2, 2, 2, 0, 2, 2, 2, 1, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 0, 2, 0, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 2, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 0, 2, 0, 0, 0, 1, 1, 1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 2, 2, 0, 0, 2, 2, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 2, 1, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 0, 0, 2, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 0, 0, 1, 0, 2, 2, 0, 0, 0, 2, 0, 1, 1, 0, 2, 0, 2, 2, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 2, 2, 0, 2, 2, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 2, 2, 0, 2, 2, 2, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 0, 0, 2, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 2, 2, 0, 0, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 2, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0]);
    var edgeStart = /* @__PURE__ */ new Uint16Array([0, 0, 0, 10, 11, 18, 106, 111, 117, 124, 130, 136, 145, 146, 147, 148, 149, 150, 151, 153, 154, 156, 157, 158, 160, 162, 236, 249, 251, 252, 253, 268, 270, 277, 278, 281, 282, 283, 286, 288, 307, 308, 310, 319, 324, 341, 342, 345, 346, 348, 350, 386, 387, 389, 392, 393, 397, 399, 403, 406, 438, 441, 454, 455, 463, 464, 466, 476, 490, 491, 492, 493, 502, 503, 540, 545, 561, 581, 587, 629, 631, 632, 633, 634, 661, 688, 689, 837, 843, 846, 847, 848, 853, 858, 867, 889, 890, 891, 892, 893, 894, 895, 913, 915, 916, 919, 921, 922, 924, 926, 941, 956, 961, 962, 964, 965, 966, 967, 968, 970, 973, 978, 979, 980, 982, 983, 986, 989, 990, 991, 1004, 1006, 1018, 1029, 1037, 1039, 1079, 1082, 1086, 1087, 1089, 1092, 1103, 1105, 1115, 1117, 1123, 1125, 1126, 1128, 1131, 1132, 1133, 1186, 1188, 1190, 1210, 1211, 1212, 1213, 1215, 1226, 1257, 1268, 1269, 1282, 1292, 1301, 1309, 1310, 1315, 1329, 1340, 1352, 1364, 1378, 1379, 1390, 1424, 1425, 1426, 1442, 1458, 1470, 1543, 1544, 1546, 1547, 1583, 1602, 1603, 1604, 1605, 1606, 1609, 1613, 1616, 1618, 1652, 1653, 1661, 1662, 1663, 1664, 1665, 1666, 1668, 1670, 1672, 1673, 1677, 1678, 1679, 1681, 1683, 1684, 1686, 1687, 1688, 1699, 1701, 1702, 1706, 1707, 1710, 1717, 1718, 1723, 1727, 1728, 1730, 1731, 1732, 1733, 1734, 1735, 1736, 1737, 1738, 1739, 1740, 1741, 1742, 1743, 1745, 1746, 1747, 2209, 2212, 2213, 2215, 2222, 2229, 2239, 2243, 2254, 2255, 2256, 2268, 2269, 2271, 2273, 2274, 2281, 2282, 2284, 2285, 2287, 2288, 2289, 2290, 2291, 2366, 2368, 2389, 2390, 2391, 2393, 2394, 2396, 2397, 2452, 2453, 2454, 2461, 2467, 2477, 2487, 2540, 2541, 2542, 2552, 2566, 2567, 2570, 2577, 2578, 2586, 2588, 2589, 2590, 2591, 2602, 2603, 2604, 2606, 2607, 2609, 2610, 2619, 2631, 2637, 2639, 2671, 2675, 2677, 2678, 2680, 2681, 2693, 2694, 2696, 2704, 2711, 2717, 2722, 2723, 2729, 2732, 2738, 2745, 2752, 2760, 2761, 2762, 2800, 2806, 2810, 2827, 2828, 2833, 2851, 2882, 2900, 2902, 2905, 2913, 2915, 2922, 2974, 2998, 2999, 3e3, 3001, 3002, 3003, 3004, 3011, 3012, 3013, 3014, 3015, 3016, 3018, 3019, 3023, 3105, 3118, 3119, 3556, 3560, 3574, 3626, 3654, 3676, 3734, 3756, 3771, 3834, 3885, 3923, 3959, 3984, 4126, 4172, 4223, 4242, 4276, 4291, 4311, 4341, 4372, 4395, 4426, 4456, 4488, 4515, 4590, 4612, 4650, 4660, 4694, 4713, 4739, 4781, 4831, 4857, 4926, 4927, 4929, 4952, 4975, 5011, 5042, 5059, 5116, 5129, 5153, 5182, 5184, 5218, 5234, 5262, 5567, 5576, 5585, 5592, 5609, 5613, 5619, 5658, 5660, 5667, 5674, 5683, 5690, 5691, 5692, 5704, 5707, 5722, 5723, 5732, 5733, 5742, 5751, 5757, 5759, 5760, 5761, 5799, 5800, 5802, 5810, 5817, 5830, 5834, 5836, 5837, 5843, 5850, 5864, 5874, 5879, 5887, 5895, 5901, 5902, 5906, 5908, 5909, 5921, 5993, 5994, 5995, 5996, 5998, 5999, 6002, 6004, 6007, 6011, 6012, 6013, 6019, 6020, 6021, 6023, 6025, 6027, 6028, 6029, 6032, 6034, 6037, 6038, 6040, 6238, 6245, 6246, 6247, 6257, 6262, 6279, 6293, 6302, 6303, 6304, 6308, 6309, 6311, 6313, 6319, 6320, 6323, 6324, 6326, 6327, 6328, 7228, 7231, 7235, 7253, 7262, 7265, 7272, 7273, 7275, 7276, 7277, 7279, 7331, 7332, 7335, 7336, 7454, 7455, 7466, 7482, 7489, 7492, 7501, 7502, 7503, 7518, 7573, 7765, 7767, 7769, 7770, 7772, 7777, 7790, 7805, 7812, 7821, 7824, 7827, 7834, 7842, 7846, 7847, 7848, 7862, 7867, 7876, 7877, 7878, 7882, 7917, 7918, 7939, 7946, 7954, 7955, 7960, 7968, 8012, 8013, 8019, 8022, 8035, 8040, 8041, 8043, 8045, 8082, 8083, 8089, 8096, 8097, 8107, 8116, 8131, 8135, 8137, 8189, 8190, 8195, 8196, 8199, 8201, 8202, 8203, 8212, 8226, 8234, 8248, 8259, 8260, 8262, 8264, 8286, 8297, 8303, 8304, 8316, 8328, 8415, 8427, 8435, 8438, 8444, 8469, 8472, 8473, 8474, 8475, 8477, 8480, 8483, 8494, 8496, 8498, 8526, 8601, 8608, 8612, 8613, 8622, 8644, 8645, 8650, 8651, 8733, 8735, 8736, 8745, 8749, 8755, 8761, 8767, 8777, 8782, 8783, 8801, 8812, 8817, 8822, 8832, 8838, 8842, 8848, 8854, 10461, 10462, 10463, 10470, 10472]);
    var edgeLength = /* @__PURE__ */ new Uint8Array([3, 3, 3, 3, 3, 3, 3, 3, 5, 8, 8, 2, 2, 3, 3, 3, 3, 3, 8, 5, 5, 5, 5, 5, 3, 3, 5, 5, 9, 12, 19, 8, 19, 8, 11, 9, 9, 8, 7, 7, 6, 8, 9, 16, 10, 7, 7, 11, 8, 6, 6, 9, 7, 11, 7, 14, 4, 4, 4, 4, 4, 4, 10, 7, 6, 6, 6, 6, 10, 10, 6, 10, 10, 22, 11, 9, 10, 10, 10, 9, 10, 8, 7, 7, 7, 8, 21, 13, 11, 11, 9, 10, 9, 13, 10, 8, 8, 9, 12, 9, 7, 10, 7, 7, 13, 7, 3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 8, 6, 3, 3, 3, 3, 3, 3, 2, 5, 3, 3, 3, 7, 2, 2, 2, 2, 2, 2, 3, 3, 3, 1, 1, 7, 8, 5, 2, 2, 7, 4, 5, 7, 2, 2, 1, 4, 1, 11, 9, 9, 5, 5, 8, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 5, 5, 11, 9, 9, 8, 9, 9, 13, 7, 14, 7, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 10, 7, 11, 9, 4, 4, 4, 4, 4, 6, 6, 6, 6, 13, 6, 8, 7, 10, 10, 9, 9, 7, 9, 8, 9, 8, 7, 10, 6, 9, 8, 10, 10, 7, 8, 1, 9, 10, 12, 12, 12, 10, 9, 9, 10, 10, 9, 9, 1, 1, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 6, 6, 4, 2, 3, 3, 3, 3, 7, 4, 4, 4, 3, 3, 6, 7, 3, 4, 1, 2, 2, 2, 6, 1, 2, 2, 2, 2, 2, 12, 5, 3, 8, 9, 13, 4, 4, 13, 9, 9, 11, 7, 3, 12, 9, 2, 2, 2, 3, 3, 3, 3, 3, 8, 2, 2, 3, 3, 3, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 3, 7, 10, 15, 15, 7, 15, 20, 15, 9, 10, 10, 12, 14, 14, 14, 12, 12, 12, 12, 12, 14, 14, 10, 10, 10, 10, 14, 9, 9, 9, 9, 10, 14, 14, 14, 13, 13, 14, 9, 9, 9, 9, 9, 9, 7, 8, 6, 8, 8, 6, 8, 13, 8, 8, 6, 13, 8, 11, 13, 8, 6, 13, 8, 6, 9, 10, 10, 12, 14, 14, 14, 12, 12, 12, 12, 14, 14, 10, 10, 10, 10, 9, 9, 9, 10, 14, 14, 11, 13, 13, 9, 9, 9, 9, 9, 9, 2, 6, 9, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 2, 3, 3, 3, 3, 3, 3, 7, 7, 2, 3, 2, 2, 5, 3, 3, 3, 3, 3, 3, 4, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 5, 7, 4, 2, 2, 12, 8, 10, 8, 10, 7, 18, 4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 5, 2, 2, 3, 3, 3, 5, 5, 3, 8, 8, 6, 8, 6, 6, 4, 6, 7, 7, 7, 10, 11, 2, 5, 5, 3, 3, 3, 3, 3, 3, 5, 5, 6, 11, 10, 7, 7, 7, 4, 4, 4, 2, 3, 3, 3, 3, 3, 2, 2, 7, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 7, 7, 7, 11, 7, 6, 9, 6, 6, 8, 10, 8, 6, 8, 13, 4, 4, 4, 4, 4, 10, 8, 11, 8, 8, 8, 10, 10, 7, 5, 4, 4, 4, 10, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 7, 10, 13, 7, 8, 7, 11, 8, 8, 6, 9, 8, 8, 6, 6, 6, 8, 8, 6, 6, 6, 6, 6, 9, 7, 6, 4, 4, 4, 4, 4, 4, 4, 6, 6, 6, 9, 7, 8, 10, 8, 8, 2, 3, 3, 3, 3, 3, 2, 8, 9, 9, 2, 2, 2, 3, 3, 3, 2, 3, 3, 3, 9, 2, 2, 3, 3, 3, 3, 3, 3, 5, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 12, 5, 5, 3, 5, 4, 2, 3, 2, 4, 3, 9, 2, 2, 2, 2, 2, 5, 5, 3, 8, 8, 13, 6, 10, 9, 4, 7, 9, 11, 2, 3, 7, 3, 3, 4, 1, 3, 4, 2, 9, 3, 3, 12, 5, 3, 7, 10, 10, 7, 4, 4, 6, 14, 7, 9, 7, 13, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 8, 15, 4, 4, 2, 3, 3, 3, 7, 4, 9, 9, 2, 3, 3, 3, 5, 3, 2, 2, 7, 2, 7, 6, 6, 7, 2, 4, 2, 2, 2, 2, 2, 2, 8, 8, 8, 9, 5, 2, 3, 3, 3, 3, 3, 3, 10, 7, 4, 4, 4, 4, 3, 4, 2, 3, 3, 3, 3, 3, 10, 7, 4, 4, 4, 4, 2, 3, 3, 3, 3, 10, 7, 4, 4, 4, 4, 3, 9, 6, 6, 6, 9, 13, 9, 2, 2, 2, 8, 7, 9, 5, 3, 3, 3, 5, 5, 13, 12, 9, 10, 7, 8, 7, 6, 8, 6, 11, 12, 7, 10, 4, 4, 7, 8, 11, 6, 7, 9, 8, 7, 10, 8, 9, 15, 7, 8, 5, 4, 7, 2, 3, 3, 3, 2, 14, 10, 2, 14, 10, 2, 14, 3, 9, 13, 13, 10, 14, 16, 17, 11, 2, 14, 2, 14, 3, 9, 13, 10, 14, 16, 17, 11, 14, 10, 14, 2, 7, 3, 10, 7, 14, 10, 2, 14, 10, 9, 9, 17, 6, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 10, 10, 10, 12, 9, 4, 10, 10, 11, 8, 8, 8, 7, 9, 5, 3, 3, 3, 3, 3, 3, 3, 3, 5, 8, 4, 4, 4, 4, 4, 4, 6, 16, 3, 3, 14, 3, 14, 2, 14, 9, 13, 10, 10, 14, 16, 17, 11, 6, 9, 10, 10, 12, 14, 14, 14, 12, 12, 12, 12, 14, 14, 10, 10, 10, 10, 14, 9, 9, 9, 10, 14, 14, 14, 9, 9, 9, 9, 9, 9, 2, 14, 9, 13, 10, 10, 14, 16, 17, 11, 6, 14, 2, 14, 9, 17, 13, 10, 10, 14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 10, 14, 17, 16, 17, 11, 2, 14, 9, 13, 10, 14, 16, 17, 11, 2, 14, 9, 13, 10, 17, 16, 11, 17, 2, 14, 10, 19, 7, 2, 14, 9, 13, 10, 19, 10, 7, 14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 10, 19, 7, 14, 16, 17, 11, 2, 14, 9, 13, 10, 10, 14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 10, 10, 14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 17, 13, 10, 10, 14, 17, 16, 17, 11, 6, 3, 2, 14, 9, 13, 10, 10, 14, 16, 17, 11, 6, 9, 10, 12, 14, 14, 14, 12, 12, 12, 12, 12, 14, 14, 14, 10, 10, 10, 14, 9, 9, 9, 9, 14, 14, 14, 13, 13, 14, 9, 9, 9, 9, 9, 9, 4, 11, 2, 14, 9, 13, 17, 13, 10, 19, 10, 7, 14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 17, 13, 10, 19, 10, 7, 14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 10, 19, 7, 14, 17, 16, 17, 11, 2, 9, 10, 10, 7, 17, 3, 3, 12, 12, 16, 15, 15, 12, 14, 14, 14, 20, 20, 13, 12, 12, 12, 12, 12, 12, 20, 25, 14, 14, 12, 12, 10, 10, 10, 10, 14, 9, 9, 9, 25, 4, 9, 17, 10, 7, 14, 16, 21, 13, 13, 14, 20, 14, 13, 17, 24, 9, 12, 13, 25, 13, 21, 20, 17, 9, 9, 9, 9, 9, 9, 12, 17, 4, 4, 9, 9, 9, 10, 10, 12, 14, 14, 14, 12, 12, 12, 12, 12, 14, 14, 10, 10, 10, 10, 14, 9, 9, 9, 9, 10, 14, 14, 14, 13, 13, 14, 9, 9, 9, 9, 9, 9, 9, 10, 14, 12, 12, 14, 14, 10, 9, 9, 9, 10, 14, 14, 14, 9, 9, 9, 9, 2, 1, 5, 8, 7, 11, 11, 1, 3, 3, 3, 5, 3, 3, 4, 8, 9, 10, 10, 12, 14, 14, 14, 12, 12, 12, 12, 14, 14, 10, 10, 10, 10, 14, 9, 9, 9, 10, 14, 14, 14, 13, 13, 14, 9, 9, 9, 9, 9, 9, 7, 4, 4, 4, 4, 4, 4, 4, 4, 4, 10, 2, 2, 6, 7, 6, 2, 3, 2, 3, 6, 2, 7, 6, 10, 7, 4, 9, 12, 6, 14, 4, 12, 7, 2, 2, 1, 2, 7, 6, 4, 4, 4, 6, 8, 8, 7, 2, 2, 13, 2, 2, 2, 2, 6, 2, 8, 12, 2, 7, 7, 6, 8, 10, 12, 2, 2, 2, 3, 3, 13, 2, 2, 3, 3, 6, 7, 6, 4, 5, 6, 3, 3, 3, 3, 4, 16, 8, 5, 4, 3, 3, 3, 5, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 11, 12, 7, 7, 13, 9, 10, 17, 12, 8, 9, 7, 17, 17, 8, 5, 12, 10, 13, 14, 5, 5, 5, 13, 5, 5, 5, 3, 3, 3, 5, 16, 5, 5, 5, 5, 7, 12, 14, 8, 12, 8, 10, 12, 9, 11, 7, 9, 7, 10, 7, 13, 13, 9, 7, 12, 8, 17, 7, 7, 16, 10, 13, 13, 8, 10, 10, 14, 17, 7, 16, 16, 15, 8, 10, 10, 12, 17, 17, 7, 17, 14, 7, 10, 17, 8, 7, 7, 7, 8, 15, 15, 7, 14, 10, 10, 10, 11, 11, 7, 7, 13, 8, 10, 7, 16, 7, 8, 7, 14, 17, 12, 10, 11, 21, 8, 9, 7, 13, 9, 8, 6, 13, 6, 12, 7, 6, 13, 10, 10, 10, 8, 18, 9, 17, 13, 10, 12, 6, 13, 6, 11, 8, 13, 10, 13, 18, 13, 11, 13, 8, 16, 7, 10, 8, 16, 12, 10, 8, 8, 14, 11, 8, 15, 8, 8, 7, 7, 12, 7, 8, 9, 14, 15, 8, 9, 10, 9, 15, 7, 8, 8, 12, 13, 9, 10, 15, 13, 7, 10, 10, 20, 7, 6, 9, 6, 6, 14, 11, 14, 11, 12, 9, 10, 16, 16, 12, 7, 11, 28, 8, 11, 10, 7, 21, 8, 7, 9, 4, 4, 4, 17, 7, 8, 6, 9, 6, 6, 13, 6, 6, 6, 6, 18, 20, 14, 8, 11, 12, 9, 10, 13, 15, 15, 19, 8, 9, 12, 7, 10, 16, 12, 9, 9, 9, 14, 12, 11, 10, 9, 12, 11, 18, 9, 9, 9, 10, 7, 7, 16, 8, 9, 7, 13, 12, 10, 14, 18, 7, 8, 11, 10, 7, 7, 8, 8, 13, 7, 7, 7, 11, 15, 13, 11, 7, 8, 15, 11, 7, 8, 18, 14, 13, 18, 15, 10, 12, 12, 9, 7, 11, 11, 8, 7, 10, 8, 14, 12, 10, 18, 7, 10, 9, 7, 8, 13, 10, 14, 10, 8, 8, 23, 7, 7, 11, 12, 12, 17, 7, 7, 11, 11, 17, 16, 16, 7, 8, 11, 14, 14, 8, 10, 7, 15, 7, 16, 16, 13, 9, 11, 9, 15, 15, 11, 11, 7, 7, 14, 7, 9, 7, 7, 16, 10, 13, 10, 11, 14, 7, 11, 10, 11, 7, 11, 10, 11, 15, 11, 15, 10, 12, 10, 14, 13, 11, 11, 12, 13, 10, 7, 13, 16, 12, 21, 15, 9, 10, 10, 7, 11, 14, 17, 7, 7, 8, 11, 13, 12, 8, 15, 14, 14, 8, 17, 12, 10, 10, 7, 9, 11, 7, 10, 7, 11, 18, 7, 11, 7, 12, 11, 8, 8, 14, 12, 7, 8, 15, 3, 7, 7, 5, 2, 9, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 2, 5, 3, 3, 3, 3, 3, 3, 4, 4, 3, 3, 3, 3, 3, 3, 5, 11, 6, 4, 7, 10, 7, 7, 11, 1, 10, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 5, 7, 3, 5, 6, 3, 3, 5, 2, 2, 5, 3, 4, 13, 11, 3, 3, 6, 3, 5, 14, 2, 2, 3, 8, 2, 2, 12, 5, 18, 5, 3, 3, 3, 3, 16, 5, 5, 5, 10, 7, 13, 12, 13, 9, 12, 14, 19, 9, 9, 21, 9, 9, 10, 6, 9, 6, 15, 10, 6, 12, 8, 6, 10, 15, 4, 4, 6, 6, 9, 9, 12, 16, 14, 23, 7, 7, 7, 14, 9, 7, 7, 11, 14, 10, 7, 10, 10, 10, 12, 6, 11, 10, 13, 11, 15, 11, 7, 12, 10, 3, 7, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 4, 3, 7, 5, 1, 5, 2, 2, 2, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 5, 5, 10, 9, 11, 8, 7, 12, 8, 9, 7, 6, 13, 11, 6, 13, 7, 9, 9, 4, 4, 4, 4, 4, 6, 10, 7, 8, 13, 11, 8, 8, 9, 14, 7, 14, 8, 10, 7, 9, 7, 7, 9, 6, 9, 2, 12, 5, 3, 3, 13, 4, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 8, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 9, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 2, 2, 5, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 1, 7, 6, 4, 12, 3, 3, 3, 3, 3, 8, 7, 3, 3, 3, 3, 3, 3, 4, 4, 11, 15, 14, 2, 8, 3, 5, 5, 8, 10, 8, 6, 4, 7, 17, 7, 4, 5, 2, 6, 3, 5, 4, 2, 2, 12, 5, 5, 3, 15, 13, 8, 11, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 5, 3, 3, 3, 3, 4, 2, 3, 18, 2, 12, 5, 3, 3, 3, 3, 3, 5, 16, 8, 8, 9, 6, 6, 4, 4, 4, 4, 31, 6, 6, 10, 11, 21, 10, 9, 7, 10, 7, 7, 2, 4, 4, 4, 4, 6, 5, 3, 3, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 6, 4, 6, 2, 2, 2, 5, 3, 3, 3, 7, 7, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 8, 2, 3, 3, 3, 3, 3, 5, 9, 11, 3, 3, 3, 3, 4, 4, 3, 3, 3, 3, 3, 5, 10, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 2, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 11, 10, 10, 10, 10, 10, 11, 10, 11, 10, 11, 10, 9, 9, 11, 3, 3, 3, 3, 3, 3, 2, 2, 3, 3, 5, 5, 3, 7, 8, 8, 7, 6, 6, 11, 4, 4, 4, 4, 7, 8, 9, 9, 2, 3, 7, 4, 4, 2, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 2, 2, 5, 5, 5, 5, 5, 3, 3, 5, 5, 5, 7, 7, 6, 6, 6, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 6, 6, 8, 8, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 4, 6, 9, 12, 3, 7, 10, 7, 2, 2, 3, 3, 3, 3, 3, 4, 3, 3, 2, 2, 2, 2, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 8, 8, 6, 6, 8, 6, 7, 4, 4, 4, 4, 4, 4, 6, 7, 5, 5, 20, 19, 8, 10, 9, 7, 10, 6, 8, 11, 6, 6, 6, 6, 13, 12, 8, 6, 7, 14, 11, 9, 2, 5, 3, 6, 2, 3, 2, 2, 2, 2, 2, 2, 2, 5, 4, 3, 7, 6, 4, 7, 4, 3, 6, 4, 7, 2, 2, 7, 7, 7, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 9, 10, 10, 11, 7, 8, 20, 7, 9, 8, 9, 8, 12, 6, 6, 6, 8, 9, 8, 12, 6, 6, 8, 13, 10, 12, 6, 6, 7, 7, 9, 6, 4, 4, 4, 4, 4, 4, 10, 6, 6, 6, 7, 14, 11, 10, 7, 8, 10, 8, 11, 14, 11, 11, 9, 7, 9, 8, 11, 9, 17, 10, 9, 2, 2, 2, 9, 3, 3, 3, 3, 15, 14, 9, 5, 5, 2, 8, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 15, 12, 22, 19, 17, 18, 18, 19, 21, 7, 16, 16, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 7, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 9, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 7, 16, 11, 11, 7, 7, 7, 7, 17, 7, 8, 12, 15, 9, 19, 7, 19, 8, 21, 11, 12, 19, 14, 22, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 16, 16, 19, 24, 12, 7, 14, 7, 12, 7, 8, 10, 10, 13, 7, 12, 12, 7, 7, 10, 18, 15, 12, 16, 7, 14, 12, 17, 10, 16, 17, 12, 17, 25, 7, 7, 7, 13, 6, 9, 6, 9, 18, 6, 6, 11, 20, 10, 6, 6, 6, 6, 6, 6, 17, 6, 6, 6, 15, 6, 6, 6, 6, 6, 8, 14, 11, 12, 11, 15, 13, 19, 17, 21, 7, 18, 8, 13, 13, 8, 12, 8, 6, 6, 13, 6, 15, 15, 16, 6, 6, 16, 6, 6, 6, 14, 6, 18, 6, 6, 6, 17, 18, 9, 13, 15, 8, 19, 8, 15, 15, 18, 14, 16, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 6, 11, 10, 11, 6, 21, 23, 12, 17, 12, 11, 14, 13, 22, 15, 15, 11, 12, 14, 12, 7, 12, 8, 12, 14, 12, 18, 10, 8, 16, 19, 17, 12, 14, 15, 8, 19, 17, 12, 13, 13, 15, 18, 13, 23, 24, 23, 21, 17, 24, 8, 21, 8, 14, 14, 16, 20, 14, 8, 8, 15, 20, 8, 19, 21, 9, 8, 13, 12, 13, 15, 11, 8, 11, 9, 9, 8, 11, 8, 21, 14, 21, 15, 15, 13, 7, 19, 7, 7, 7, 7, 7, 7, 16, 12, 17, 18, 7, 7, 11, 11, 7, 9, 9, 2, 2, 3, 3, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 10, 10, 7, 9, 7, 7, 7, 6, 8, 6, 6, 6, 6, 6, 6, 6, 7, 6, 8, 6, 6, 9, 7, 7, 7, 4, 4, 4, 4, 4, 4, 4, 4, 8, 9, 8, 7, 8, 7, 8, 10, 7, 5, 5, 5, 5, 5, 5, 3, 9, 7, 7, 8, 6, 6, 6, 6, 6, 6, 6, 6, 9, 6, 6, 9, 11, 13, 7, 8, 9, 9, 5, 5, 5, 7, 8, 6, 6, 6, 6, 6, 6, 6, 7, 8, 9, 7, 10, 9, 10, 7, 8, 5, 5, 5, 5, 5, 5, 7, 7, 9, 8, 7, 7, 6, 6, 6, 6, 6, 6, 10, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 9, 10, 4, 4, 4, 4, 8, 7, 7, 10, 10, 9, 8, 8, 15, 9, 8, 8, 8, 8, 8, 9, 10, 9, 10, 7, 8, 13, 5, 5, 5, 5, 5, 3, 3, 7, 7, 8, 6, 6, 6, 4, 4, 11, 9, 7, 8, 9, 10, 7, 5, 5, 5, 5, 5, 3, 3, 7, 6, 6, 13, 7, 9, 8, 7, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 7, 8, 7, 8, 13, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 8, 8, 6, 6, 6, 6, 7, 6, 7, 6, 6, 9, 7, 4, 4, 4, 4, 4, 4, 4, 7, 8, 7, 8, 9, 8, 8, 8, 7, 10, 7, 8, 5, 5, 5, 5, 5, 5, 5, 5, 3, 7, 7, 7, 7, 9, 7, 10, 9, 6, 6, 6, 6, 6, 8, 8, 6, 6, 6, 7, 6, 6, 6, 9, 9, 4, 4, 13, 7, 10, 9, 9, 12, 7, 8, 8, 10, 8, 8, 8, 8, 8, 8, 5, 5, 5, 5, 3, 7, 7, 11, 7, 9, 8, 8, 6, 6, 10, 6, 8, 8, 8, 6, 7, 6, 6, 12, 4, 4, 4, 4, 4, 4, 4, 4, 4, 9, 8, 8, 16, 8, 9, 8, 7, 5, 5, 5, 5, 5, 3, 3, 7, 7, 7, 10, 15, 8, 9, 8, 9, 9, 6, 6, 6, 6, 6, 6, 7, 4, 8, 7, 8, 8, 7, 8, 11, 8, 5, 5, 5, 5, 5, 3, 7, 7, 6, 11, 16, 7, 6, 4, 4, 4, 4, 9, 9, 8, 8, 8, 13, 12, 8, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 11, 7, 8, 8, 9, 13, 7, 7, 7, 9, 8, 8, 9, 12, 7, 12, 7, 12, 8, 7, 10, 12, 9, 9, 6, 6, 8, 8, 6, 6, 6, 6, 6, 6, 6, 9, 8, 9, 11, 8, 6, 6, 6, 6, 6, 12, 7, 6, 6, 6, 9, 7, 7, 6, 6, 6, 6, 6, 11, 9, 6, 6, 6, 6, 6, 7, 9, 4, 4, 4, 4, 4, 4, 4, 4, 9, 9, 9, 9, 7, 7, 7, 7, 7, 11, 7, 7, 8, 8, 8, 8, 8, 8, 9, 8, 9, 9, 7, 7, 11, 11, 7, 12, 8, 8, 8, 8, 8, 7, 8, 8, 8, 8, 8, 13, 12, 8, 8, 8, 8, 7, 7, 7, 9, 5, 5, 5, 5, 5, 5, 5, 3, 3, 7, 7, 11, 7, 8, 8, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 10, 11, 6, 7, 9, 4, 4, 4, 4, 4, 4, 9, 9, 8, 9, 8, 8, 8, 7, 7, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 11, 7, 7, 7, 9, 6, 6, 11, 8, 10, 6, 6, 6, 12, 8, 8, 7, 6, 6, 8, 7, 4, 4, 4, 4, 4, 4, 4, 4, 9, 10, 9, 9, 8, 10, 9, 11, 8, 5, 5, 5, 7, 6, 6, 8, 7, 4, 4, 4, 4, 8, 7, 7, 8, 7, 8, 8, 5, 5, 5, 5, 7, 7, 8, 8, 8, 6, 6, 6, 6, 6, 10, 8, 9, 13, 6, 7, 6, 6, 8, 7, 8, 4, 4, 4, 4, 11, 8, 8, 8, 10, 5, 5, 8, 7, 8, 13, 8, 7, 6, 8, 6, 9, 7, 8, 7, 5, 5, 5, 5, 5, 5, 3, 3, 7, 8, 9, 6, 4, 8, 10, 10, 8, 12, 9, 13, 2, 7, 5, 5, 5, 5, 5, 7, 7, 10, 6, 6, 6, 6, 6, 6, 6, 8, 4, 4, 9, 8, 8, 8, 14, 8, 8, 8, 9, 8, 5, 5, 5, 5, 5, 3, 3, 9, 6, 6, 6, 6, 10, 12, 6, 6, 6, 6, 6, 6, 6, 4, 4, 4, 4, 11, 8, 7, 8, 8, 8, 5, 5, 3, 3, 3, 3, 7, 7, 6, 8, 6, 8, 11, 7, 6, 6, 6, 7, 4, 8, 11, 9, 10, 5, 5, 5, 3, 3, 3, 7, 7, 8, 9, 8, 15, 9, 6, 6, 6, 6, 6, 6, 11, 11, 4, 4, 4, 4, 4, 7, 9, 9, 10, 8, 7, 5, 5, 5, 5, 5, 5, 3, 3, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 9, 7, 4, 4, 4, 4, 4, 9, 9, 8, 8, 10, 13, 5, 5, 5, 3, 17, 7, 7, 7, 7, 7, 8, 6, 8, 13, 6, 6, 6, 6, 6, 6, 6, 6, 4, 4, 4, 9, 10, 8, 8, 8, 5, 5, 5, 5, 3, 7, 7, 7, 8, 8, 6, 6, 6, 8, 8, 8, 9, 10, 8, 4, 8, 10, 9, 8, 8, 8, 9, 13, 10, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 7, 8, 9, 9, 7, 7, 7, 10, 9, 9, 8, 9, 8, 8, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 8, 12, 6, 6, 6, 6, 6, 6, 6, 6, 6, 12, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 11, 8, 8, 9, 9, 10, 8, 9, 7, 7, 5, 5, 5, 5, 5, 5, 3, 7, 8, 7, 6, 6, 8, 6, 6, 10, 4, 7, 8, 9, 12, 8, 7, 7, 5, 5, 5, 5, 5, 5, 3, 3, 7, 14, 7, 9, 8, 8, 6, 6, 8, 12, 12, 6, 6, 7, 7, 10, 4, 4, 4, 4, 4, 9, 9, 14, 9, 13, 8, 7, 5, 5, 5, 6, 6, 6, 7, 4, 8, 7, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 7, 7, 7, 8, 6, 6, 6, 6, 6, 6, 12, 6, 6, 6, 6, 4, 4, 9, 9, 8, 8, 11, 7, 7, 7, 5, 5, 5, 3, 9, 8, 6, 6, 7, 4, 4, 4, 4, 4, 4, 8, 8, 11, 5, 5, 5, 7, 7, 7, 9, 6, 6, 6, 6, 6, 6, 9, 8, 4, 4, 4, 4, 7, 12, 9, 8, 8, 8, 7, 10, 10, 5, 5, 5, 5, 5, 5, 5, 3, 11, 14, 8, 7, 8, 8, 6, 6, 6, 6, 6, 8, 7, 6, 6, 6, 7, 6, 8, 9, 4, 4, 4, 7, 8, 9, 7, 9, 7, 7, 9, 8, 5, 5, 5, 5, 5, 5, 5, 5, 5, 11, 3, 9, 7, 7, 12, 14, 8, 6, 6, 12, 11, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 15, 7, 4, 4, 4, 16, 9, 9, 9, 8, 9, 9, 9, 9, 9, 8, 8, 8, 13, 11, 8, 5, 5, 5, 5, 3, 7, 6, 6, 8, 8, 8, 6, 6, 7, 10, 7, 4, 4, 4, 4, 9, 7, 8, 7, 7, 7, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 7, 7, 7, 9, 6, 6, 6, 6, 6, 8, 8, 7, 7, 9, 6, 6, 6, 7, 6, 6, 6, 6, 6, 15, 4, 4, 4, 4, 4, 8, 8, 7, 8, 12, 9, 8, 8, 8, 8, 8, 9, 8, 8, 10, 8, 8, 8, 8, 16, 9, 10, 2, 5, 5, 5, 5, 5, 5, 5, 9, 7, 6, 8, 9, 4, 4, 4, 4, 4, 7, 8, 8, 8, 9, 8, 11, 10, 5, 5, 5, 5, 3, 7, 8, 6, 6, 6, 6, 6, 8, 6, 6, 6, 6, 4, 12, 10, 12, 7, 7, 7, 7, 7, 7, 7, 5, 5, 5, 5, 3, 3, 7, 7, 10, 8, 9, 7, 6, 10, 7, 6, 6, 4, 4, 8, 9, 7, 9, 9, 9, 9, 8, 8, 8, 8, 10, 5, 5, 5, 5, 5, 5, 8, 7, 6, 6, 6, 10, 6, 7, 10, 7, 4, 4, 4, 4, 4, 4, 4, 12, 9, 10, 7, 7, 10, 8, 10, 5, 12, 9, 6, 6, 6, 6, 6, 7, 6, 4, 4, 4, 10, 9, 9, 8, 7, 7, 5, 5, 5, 5, 5, 5, 3, 3, 13, 7, 7, 9, 7, 7, 7, 8, 9, 9, 7, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 13, 9, 15, 15, 4, 4, 4, 4, 4, 10, 10, 9, 8, 9, 8, 8, 9, 7, 8, 7, 8, 5, 5, 7, 6, 6, 6, 4, 4, 4, 7, 8, 11, 8, 5, 5, 5, 5, 5, 5, 5, 7, 6, 6, 6, 6, 6, 6, 9, 11, 10, 7, 4, 4, 4, 9, 8, 8, 5, 5, 5, 5, 5, 9, 9, 6, 6, 6, 6, 6, 6, 6, 9, 9, 4, 4, 4, 4, 8, 8, 8, 9, 9, 8, 8, 8, 13, 2, 4, 2, 7, 5, 5, 5, 5, 5, 5, 9, 9, 6, 6, 6, 6, 10, 8, 8, 8, 6, 6, 6, 4, 4, 9, 8, 10, 8, 9, 8, 8, 8, 9, 8, 8, 5, 3, 3, 3, 11, 6, 6, 6, 7, 6, 6, 6, 4, 4, 9, 8, 5, 5, 5, 5, 5, 3, 11, 8, 6, 6, 6, 6, 6, 9, 7, 4, 4, 14, 10, 9, 8, 12, 8, 8, 8, 11, 15, 8, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 11, 11, 11, 10, 10, 7, 7, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 7, 11, 7, 7, 11, 11, 7, 8, 9, 10, 7, 7, 9, 9, 9, 9, 7, 7, 10, 8, 13, 8, 8, 8, 8, 11, 10, 6, 6, 8, 10, 11, 14, 14, 6, 6, 6, 6, 6, 6, 9, 11, 7, 7, 6, 8, 12, 11, 11, 6, 6, 10, 6, 6, 6, 6, 6, 10, 7, 7, 6, 6, 11, 6, 6, 6, 11, 8, 9, 7, 6, 10, 11, 9, 10, 11, 7, 11, 8, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 8, 6, 6, 8, 9, 10, 9, 6, 6, 6, 10, 6, 6, 6, 6, 11, 10, 11, 10, 9, 8, 7, 7, 7, 7, 11, 14, 8, 10, 9, 9, 8, 8, 7, 11, 8, 8, 8, 11, 11, 10, 10, 9, 10, 8, 11, 10, 8, 11, 9, 12, 8, 10, 8, 11, 8, 9, 9, 11, 11, 10, 11, 13, 8, 7, 8, 8, 9, 7, 8, 8, 8, 8, 7, 8, 2, 2, 2, 2, 2, 2, 2, 4, 4, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 3, 3, 3, 3, 3, 3, 3, 3, 8, 6, 4, 4, 4, 11, 7, 11, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 5, 5, 5, 5, 3, 3, 3, 3, 8, 7, 7, 8, 8, 4, 8, 7, 7, 7, 9, 7, 8, 9, 8, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 2, 3, 3, 3, 3, 3, 3, 4, 5, 5, 3, 3, 8, 8, 6, 9, 4, 4, 10, 7, 3, 3, 3, 2, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 3, 2, 2, 2, 3, 3, 3, 3, 3, 4, 10, 2, 3, 3, 3, 3, 3, 3, 3, 4, 2, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 3, 3, 3, 5, 2, 4, 2, 6, 2, 2, 9, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 9, 8, 7, 9, 6, 6, 11, 4, 4, 4, 4, 4, 4, 4, 4, 6, 6, 7, 7, 11, 8, 8, 6, 5, 11, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 2, 3, 3, 3, 3, 3, 3, 6, 4, 4, 4, 4, 3, 3, 3, 3, 5, 7, 2, 3, 3, 3, 3, 3, 8, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 4, 4, 4, 4, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 2, 3, 3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 3, 6, 3, 3, 8, 10, 3, 4, 4, 1, 1, 1, 1, 1, 1, 1, 8, 9, 10, 7, 7, 1, 14, 18, 13, 18, 13, 10, 10, 16, 13, 18, 16, 13, 16, 18, 13, 22, 16, 16, 16, 14, 21, 16, 9, 14, 16, 9, 9, 14, 10, 10, 14, 12, 14, 19, 12, 11, 18, 13, 17, 15, 15, 15, 15, 16, 14, 13, 19, 18, 15, 19, 18, 12, 18, 12, 11, 20, 14, 15, 10, 17, 17, 16, 19, 20, 21, 15, 13, 16, 15, 15, 15, 1, 1, 3, 8, 7, 7, 8, 8, 8, 1, 6, 1, 1, 6, 3, 3, 4, 7, 3, 3, 5, 5, 4, 4, 4, 4, 4, 2, 7, 7, 8, 12, 3, 4, 5, 1, 3, 4, 4, 10, 4, 3, 3, 3, 8, 7, 7, 2, 2, 2, 2, 2, 2, 2, 2, 2, 12, 9, 20, 7, 5, 5, 5, 9, 13, 5, 5, 5, 5, 5, 3, 3, 3, 16, 5, 5, 5, 13, 7, 8, 8, 11, 8, 7, 9, 7, 11, 12, 9, 9, 8, 8, 11, 10, 14, 7, 12, 10, 11, 13, 7, 9, 11, 17, 17, 14, 13, 7, 8, 7, 10, 10, 7, 16, 13, 7, 8, 17, 12, 9, 8, 6, 7, 10, 6, 6, 12, 6, 8, 10, 8, 8, 8, 6, 8, 6, 14, 6, 6, 6, 13, 6, 10, 6, 6, 7, 14, 8, 6, 6, 10, 11, 10, 9, 9, 7, 7, 6, 6, 6, 9, 9, 7, 9, 10, 9, 13, 12, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 6, 6, 6, 8, 8, 6, 8, 9, 10, 9, 7, 10, 10, 8, 7, 8, 7, 10, 12, 9, 8, 15, 8, 7, 8, 8, 7, 7, 15, 13, 7, 10, 9, 14, 18, 16, 7, 24, 7, 8, 10, 11, 16, 8, 14, 7, 9, 9, 9, 13, 19, 14, 15, 14, 11, 7, 13, 9, 10, 7, 13, 9, 10, 11, 12, 8, 9, 2, 3, 5, 8, 7, 4, 4, 15, 10, 5, 3, 3, 3, 3, 3, 5, 4, 4, 4, 2, 2, 2, 2, 2, 1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 12, 5, 3, 8, 10, 15, 6, 7, 2, 3, 2, 5, 5, 12, 2, 5, 5, 5, 5, 2, 2, 5, 5, 12, 9, 5, 2, 2, 9, 5, 5, 12, 12, 5, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 9, 12, 5, 8, 8, 9, 5, 5, 5, 8, 19, 7, 16, 15, 14, 9, 9, 9, 9, 7, 11, 11, 11, 7, 14, 10, 10, 5, 5, 5, 5, 5, 5, 5, 5, 5, 15, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 9, 9, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 14, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 15, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 12, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 9, 9, 12, 9, 9, 12, 12, 12, 15, 7, 11, 7, 14, 11, 18, 13, 8, 18, 15, 18, 12, 14, 12, 8, 8, 8, 8, 9, 9, 9, 12, 7, 10, 10, 8, 8, 12, 12, 12, 7, 12, 12, 9, 7, 7, 7, 7, 7, 8, 15, 12, 9, 10, 10, 7, 10, 10, 13, 11, 10, 9, 22, 11, 9, 8, 8, 8, 8, 8, 13, 18, 13, 9, 15, 19, 9, 7, 7, 10, 7, 7, 7, 11, 8, 13, 17, 7, 7, 10, 10, 10, 7, 20, 16, 7, 7, 7, 7, 7, 7, 11, 21, 12, 12, 13, 11, 14, 16, 8, 8, 13, 11, 7, 7, 13, 7, 7, 14, 15, 15, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 13, 10, 18, 6, 6, 6, 6, 6, 6, 6, 6, 6, 11, 8, 8, 12, 12, 11, 11, 8, 12, 9, 9, 9, 13, 13, 9, 9, 9, 9, 9, 9, 6, 10, 12, 6, 6, 6, 6, 17, 11, 7, 7, 7, 7, 14, 14, 12, 6, 7, 7, 6, 6, 15, 10, 13, 10, 6, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 13, 9, 9, 15, 13, 6, 12, 12, 6, 19, 11, 10, 7, 7, 16, 8, 19, 17, 9, 9, 9, 9, 9, 6, 6, 6, 10, 8, 16, 8, 6, 6, 9, 6, 6, 6, 6, 6, 6, 6, 6, 8, 8, 8, 6, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 14, 6, 6, 6, 6, 20, 6, 9, 6, 14, 9, 9, 9, 6, 9, 8, 8, 12, 9, 8, 8, 8, 8, 7, 8, 12, 7, 8, 8, 8, 6, 8, 6, 6, 6, 6, 6, 6, 6, 9, 8, 8, 6, 6, 13, 9, 12, 13, 12, 14, 13, 12, 11, 11, 6, 8, 8, 8, 6, 13, 12, 11, 11, 12, 6, 11, 12, 11, 13, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 15, 6, 6, 6, 6, 6, 6, 6, 13, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 8, 8, 8, 8, 6, 18, 6, 12, 13, 13, 13, 9, 10, 15, 9, 12, 6, 6, 6, 6, 6, 6, 6, 6, 9, 15, 10, 9, 10, 13, 9, 19, 8, 18, 17, 10, 10, 8, 8, 6, 6, 6, 6, 6, 6, 10, 14, 8, 16, 16, 9, 8, 15, 8, 8, 10, 12, 14, 7, 7, 8, 8, 7, 7, 7, 7, 8, 13, 13, 11, 9, 9, 9, 12, 10, 17, 8, 11, 9, 7, 7, 14, 8, 14, 14, 7, 7, 7, 7, 7, 7, 14, 7, 7, 7, 7, 7, 10, 10, 8, 14, 7, 7, 7, 7, 8, 8, 8, 8, 8, 17, 9, 7, 15, 7, 8, 12, 7, 9, 14, 7, 7, 7, 9, 13, 8, 14, 7, 16, 18, 13, 15, 14, 12, 13, 10, 15, 9, 7, 7, 7, 10, 13, 15, 15, 9, 9, 9, 9, 19, 11, 7, 11, 11, 13, 8, 8, 8, 8, 7, 12, 19, 17, 9, 9, 13, 7, 7, 7, 9, 7, 7, 7, 12, 13, 15, 10, 8, 8, 14, 15, 12, 13, 13, 8, 12, 14, 7, 11, 7, 14, 15, 13, 12, 8, 8, 8, 8, 11, 13, 15, 15, 8, 13, 12, 8, 8, 8, 13, 10, 16, 14, 11, 8, 8, 12, 12, 9, 15, 15, 12, 12, 13, 8, 8, 9, 12, 13, 9, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 11, 12, 11, 7, 14, 7, 13, 13, 13, 12, 18, 16, 7, 12, 11, 10, 10, 15, 9, 9, 9, 21, 7, 7, 7, 11, 16, 8, 8, 11, 11, 7, 7, 7, 7, 7, 19, 7, 7, 7, 7, 7, 7, 7, 7, 7, 12, 8, 9, 12, 14, 11, 9, 9, 9, 22, 12, 3, 3, 4, 8, 8, 15, 4, 2, 2, 5, 5, 3, 3, 3, 3, 3, 3, 6, 6, 4, 4, 4, 12, 7, 10, 2, 3, 3, 3, 3, 3, 3, 3, 6, 7, 3, 7, 5, 14, 4, 4, 7, 8, 10, 4, 1, 3, 3, 6, 2, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 4, 2, 2, 5, 3, 4, 2, 2, 2, 2, 2, 2, 2, 11, 5, 5, 5, 11, 5, 5, 3, 5, 5, 5, 5, 11, 14, 13, 9, 11, 9, 12, 8, 11, 11, 8, 11, 16, 9, 9, 7, 10, 9, 12, 8, 15, 6, 7, 6, 6, 13, 10, 8, 11, 8, 6, 6, 6, 12, 16, 6, 11, 7, 8, 9, 18, 6, 6, 9, 4, 4, 6, 13, 6, 6, 6, 6, 8, 8, 9, 16, 7, 7, 14, 7, 8, 8, 8, 7, 7, 7, 7, 7, 7, 15, 13, 7, 10, 7, 7, 10, 12, 16, 15, 7, 9, 9, 14, 11, 11, 10, 9, 10, 8, 12, 7, 8, 7, 7, 10, 12, 7, 12, 8, 7, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 3, 3, 5, 5, 5, 10, 7, 4, 4, 4, 8, 7, 10, 9, 7, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1, 3, 3, 3, 3, 3, 3, 3, 7, 4, 5, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 6, 6, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 9, 8, 2, 2, 2, 8, 12, 7, 7, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 8, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 7, 11, 9, 8, 8, 8, 7, 8, 9, 7, 7, 9, 7, 7, 7, 10, 7, 7, 10, 9, 10, 6, 6, 6, 6, 6, 6, 15, 7, 8, 9, 9, 8, 6, 6, 10, 9, 6, 8, 13, 9, 7, 6, 6, 6, 6, 6, 6, 12, 6, 6, 7, 6, 7, 6, 6, 6, 10, 10, 7, 6, 6, 6, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 6, 14, 6, 6, 7, 7, 9, 6, 6, 6, 6, 9, 9, 8, 9, 10, 9, 8, 9, 12, 7, 7, 7, 8, 7, 10, 12, 11, 9, 10, 7, 7, 7, 9, 10, 10, 8, 12, 9, 7, 7, 9, 8, 8, 8, 10, 7, 7, 8, 9, 9, 7, 7, 7, 8, 2, 4, 2, 4, 6, 3, 4, 2, 3, 3, 3, 3, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 5, 8, 6, 4, 7, 3, 3, 3, 3, 3, 3, 3, 12, 3, 3, 3, 3, 3, 3, 4, 4, 2, 3, 5, 3, 4, 7, 3, 3, 3, 3, 3, 3, 4, 3, 3, 3, 3, 3, 3, 3, 4, 3, 3, 6, 4, 3, 4, 2, 2, 2, 5, 3, 3, 3, 3, 3, 5, 4, 4, 4, 4, 2, 7, 6, 8, 9, 2, 2, 2, 2, 3, 3, 3, 5, 7, 2, 3, 3, 8, 7, 7, 2, 2, 8, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 8, 8, 7, 7, 6, 10, 6, 9, 7, 11, 4, 6, 8, 8, 7, 8, 4, 2, 5, 5, 5, 5, 3, 3, 3, 11, 8, 9, 6, 6, 8, 7, 4, 4, 7, 6, 8, 7, 2, 2, 3, 3, 3, 3, 4, 3, 3, 3, 3, 3, 3, 3, 3, 7, 2, 2, 5, 3, 3, 2, 3, 3, 3, 3, 3, 3, 4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 12, 5, 5, 3, 3, 3, 5, 10, 12, 6, 15, 4, 6, 6, 7, 14, 9, 3, 3, 3, 3, 3, 8, 2, 2, 3, 5, 5, 3, 3, 3, 3, 3, 3, 8, 8, 6, 8, 7, 5, 8, 4, 6, 11, 2, 2, 7, 3, 3, 2, 9, 8, 5, 5, 3, 3, 3, 5, 5, 7, 7, 6, 6, 10, 6, 8, 6, 8, 9, 7, 4, 4, 4, 4, 7, 6, 6, 8, 7, 7, 10, 9, 9, 8, 11, 8, 3, 3, 3, 3, 3, 4, 4, 2, 3, 3, 3, 3, 3, 7, 6, 2, 5, 5, 6, 7, 6, 4, 8, 9, 11, 2, 2, 3, 3, 3, 3, 3, 3, 3, 2, 2, 5, 3, 3, 3, 3, 3, 9, 9, 6, 4, 8, 7, 7, 5, 9, 8, 6, 2, 6, 8, 7, 8, 5, 5, 5, 5, 5, 3, 3, 3, 16, 8, 7, 7, 7, 8, 7, 7, 7, 7, 9, 6, 9, 6, 10, 7, 7, 7, 6, 10, 8, 9, 11, 11, 8, 4, 4, 10, 8, 8, 6, 9, 6, 11, 8, 8, 8, 15, 7, 8, 9, 5, 3, 3, 3, 3, 3, 5, 2, 2, 3, 8, 9, 10, 3, 2, 2, 2, 2, 2, 2, 3, 6, 4, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 2, 3, 3, 3, 3, 3, 3, 3, 11, 5, 3, 3, 3, 3, 3, 3, 3, 3, 6, 7, 4, 4, 2, 3, 3, 3, 3, 3, 3, 3, 12, 7, 4, 12, 4, 6, 5, 4, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 11, 10, 6, 4, 6, 10, 8, 3, 3, 3, 3, 3, 3, 3, 3, 5, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 5, 3, 4, 4, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 10, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 7, 8, 8, 7, 13, 12, 10, 10, 8, 8, 7, 7, 9, 12, 11, 6, 6, 8, 8, 9, 7, 7, 7, 10, 15, 10, 4, 4, 4, 4, 4, 11, 8, 8, 9, 7, 9, 14, 14, 12, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 12, 5, 5, 5, 11, 10, 7, 9, 3, 8, 7, 3, 15, 13, 11, 4, 4, 2, 2, 2, 19, 7, 5, 5, 3, 3, 3, 3, 3, 3, 3, 5, 22, 18, 6, 14, 17, 4, 4, 19, 16, 18, 2, 3, 3, 7, 2, 3, 2, 3, 3, 6, 4, 2, 3, 3, 2, 5, 3, 3, 3, 3, 3, 3, 3, 9, 9, 2, 3, 2, 2, 2, 3, 3, 3, 5, 7, 14, 7, 7, 12, 9, 13, 6, 11, 6, 10, 9, 7, 7, 8, 12, 12, 8, 8, 8, 10, 7, 7, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 5, 8, 10, 7, 8, 11, 8, 12, 9, 4, 14, 7, 7, 9, 13, 2, 3, 3, 3, 3, 3, 3, 2, 3, 3, 3, 1, 2, 2, 3, 3, 3, 3, 3, 3, 5, 2, 2, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 8, 4, 4, 4, 3, 2, 3, 3, 3, 3, 5, 2, 2, 2, 2, 2, 2, 2, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 7, 7, 7, 7, 7, 8, 8, 8, 8, 8, 12, 9, 8, 8, 9, 8, 6, 17, 6, 6, 6, 8, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 4, 4, 8, 8, 9, 9, 9, 7, 7, 7, 7, 7, 7, 7, 9, 9, 9, 7, 8, 8, 8, 10, 7, 13, 10, 8, 9, 3, 3, 5, 3, 3, 3, 3, 3, 7, 7, 6, 6, 10, 13, 11, 11, 8, 8, 9, 8, 9, 9, 10, 10, 10, 11, 10, 10, 13, 13, 16, 15, 11, 12, 9, 9, 10, 9, 11, 10, 9, 9, 14, 7, 8, 3, 10, 7, 7, 3, 2, 2, 2, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 7, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 11, 6, 7, 4, 6, 2, 2, 3, 3, 3, 1, 3, 3, 3, 3, 3, 3, 6, 4, 4, 2, 2, 2, 3, 3, 3, 3, 4, 4, 6, 6, 6, 6, 5, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 9, 11, 6, 10, 9, 12, 7, 7, 11, 14, 9, 7, 12, 3, 3, 7, 12, 11, 12, 7, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 9, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 11, 5, 5, 5, 5, 5, 5, 5, 5, 11, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 6, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 10, 3, 3, 3, 11, 3, 5, 9, 11, 8, 12, 14, 9, 7, 8, 7, 7, 11, 11, 7, 7, 10, 9, 8, 10, 9, 7, 7, 7, 7, 7, 7, 8, 8, 7, 11, 8, 8, 8, 7, 7, 10, 8, 7, 13, 12, 7, 17, 10, 8, 8, 11, 7, 11, 11, 14, 7, 11, 7, 8, 6, 9, 20, 8, 7, 9, 16, 7, 10, 6, 11, 10, 8, 9, 7, 16, 11, 11, 9, 8, 9, 8, 8, 8, 11, 8, 15, 8, 8, 9, 7, 8, 8, 11, 10, 7, 5, 7, 10, 10, 15, 7, 7, 7, 8, 7, 8, 8, 10, 11, 10, 10, 10, 11, 11, 7, 8, 6, 8, 8, 10, 6, 8, 6, 6, 7, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 16, 6, 15, 6, 7, 11, 11, 7, 9, 10, 11, 13, 10, 6, 16, 8, 10, 12, 11, 6, 6, 6, 6, 6, 6, 6, 10, 6, 10, 7, 7, 7, 11, 7, 11, 6, 6, 6, 6, 6, 6, 17, 7, 7, 6, 6, 12, 22, 6, 6, 6, 6, 6, 8, 6, 6, 6, 6, 7, 6, 6, 5, 6, 6, 8, 11, 6, 9, 14, 11, 9, 11, 7, 7, 8, 6, 6, 6, 8, 10, 9, 6, 6, 6, 6, 9, 7, 6, 6, 6, 6, 6, 15, 6, 4, 4, 4, 6, 4, 17, 8, 11, 6, 6, 9, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 10, 6, 10, 6, 6, 6, 6, 12, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 9, 6, 6, 6, 6, 18, 6, 6, 6, 8, 9, 10, 7, 8, 9, 10, 11, 7, 13, 6, 8, 8, 6, 6, 14, 7, 7, 7, 7, 10, 7, 14, 9, 6, 6, 9, 15, 9, 7, 14, 6, 11, 14, 13, 7, 12, 8, 7, 7, 7, 7, 7, 12, 7, 10, 9, 16, 6, 8, 6, 5, 17, 6, 8, 10, 4, 6, 4, 10, 15, 17, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 8, 4, 4, 11, 7, 4, 4, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 19, 17, 6, 10, 11, 6, 6, 6, 6, 18, 6, 6, 11, 4, 4, 4, 5, 6, 6, 6, 9, 5, 6, 4, 6, 6, 4, 6, 6, 6, 6, 10, 6, 6, 4, 6, 6, 10, 6, 10, 6, 6, 6, 6, 11, 6, 6, 10, 6, 6, 8, 6, 6, 6, 8, 6, 11, 4, 11, 9, 10, 9, 11, 4, 8, 4, 11, 12, 7, 9, 8, 6, 7, 7, 8, 12, 12, 11, 13, 10, 11, 7, 7, 7, 9, 7, 11, 10, 7, 7, 7, 16, 11, 10, 11, 17, 9, 9, 8, 8, 7, 7, 7, 9, 7, 7, 7, 14, 7, 13, 9, 11, 10, 14, 10, 10, 12, 11, 10, 7, 10, 5, 14, 8, 8, 8, 9, 7, 8, 7, 7, 9, 8, 7, 8, 7, 7, 7, 7, 7, 7, 7, 11, 8, 10, 8, 7, 8, 14, 11, 8, 9, 9, 9, 8, 24, 10, 10, 12, 7, 7, 15, 11, 8, 8, 12, 11, 8, 9, 9, 7, 8, 9, 10, 11, 10, 11, 7, 12, 7, 7, 11, 9, 8, 14, 13, 12, 8, 11, 10, 8, 8, 7, 7, 14, 9, 10, 8, 9, 11, 7, 14, 8, 8, 13, 8, 8, 12, 7, 10, 14, 14, 11, 9, 10, 9, 9, 7, 7, 11, 11, 13, 9, 13, 5, 5, 5, 7, 9, 5, 11, 12, 14, 8, 7, 7, 11, 10, 9, 7, 8, 8, 7, 10, 11, 11, 5, 5, 7, 5, 5, 5, 7, 7, 15, 7, 7, 8, 7, 15, 12, 12, 10, 7, 8, 7, 11, 7, 7, 7, 23, 11, 8, 8, 11, 10, 7, 8, 11, 7, 19, 7, 7, 6, 9, 9, 9, 11, 3, 4, 7, 8, 6, 6, 4, 10, 8, 2, 2]);
    var edgeChild = /* @__PURE__ */ new Uint16Array([0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 12, 1, 1, 1, 1, 1, 17, 1, 1, 1, 1, 1, 1, 12, 1, 12, 1, 12, 13, 1, 1, 1, 1, 12, 1, 12, 1, 1, 1, 1, 1, 14, 23, 1, 1, 1, 1, 1, 1, 20, 1, 1, 1, 1, 21, 12, 1, 1, 1, 1, 1, 1, 1, 1, 22, 1, 1, 1, 16, 18, 1, 1, 15, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 24, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 19, 1, 1, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 1, 26, 27, 28, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 1, 12, 12, 12, 12, 1, 35, 0, 0, 0, 1, 1, 1, 1, 38, 37, 1, 1, 1, 1, 1, 36, 1, 1, 1, 1, 40, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 41, 0, 0, 0, 0, 42, 43, 0, 0, 0, 0, 12, 1, 1, 1, 12, 1, 1, 1, 46, 48, 48, 48, 46, 48, 46, 46, 47, 48, 46, 48, 46, 46, 46, 46, 46, 46, 48, 46, 46, 47, 46, 46, 46, 46, 48, 49, 49, 47, 48, 46, 46, 46, 46, 46, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 52, 54, 52, 52, 52, 54, 52, 53, 52, 55, 52, 53, 53, 52, 52, 52, 53, 55, 53, 55, 52, 53, 53, 12, 57, 57, 56, 58, 53, 55, 52, 52, 50, 51, 59, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 62, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 1, 69, 70, 12, 1, 1, 68, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 12, 12, 79, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 84, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 82, 85, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 83, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 12, 1, 1, 1, 1, 95, 1, 97, 1, 1, 1, 1, 1, 1, 1, 1, 100, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 103, 103, 1, 1, 12, 1, 106, 1, 1, 1, 1, 1, 1, 1, 104, 1, 105, 1, 107, 1, 1, 1, 1, 1, 108, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 116, 117, 1, 1, 1, 1, 1, 1, 119, 119, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 127, 128, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 128, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 128, 1, 1, 1, 1, 1, 1, 1, 1, 1, 132, 129, 131, 126, 1, 130, 1, 1, 120, 1, 1, 1, 1, 123, 1, 133, 1, 1, 1, 1, 1, 1, 125, 1, 114, 1, 115, 1, 12, 134, 112, 118, 1, 1, 1, 1, 1, 113, 121, 1, 12, 12, 12, 124, 122, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 12, 12, 1, 1, 1, 1, 1, 12, 140, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 12, 142, 1, 1, 1, 1, 1, 1, 1, 1, 143, 144, 12, 12, 141, 139, 48, 48, 146, 52, 52, 145, 148, 147, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 151, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 149, 0, 0, 0, 0, 1, 0, 150, 138, 1, 0, 1, 1, 12, 12, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 154, 153, 22, 1, 1, 12, 12, 1, 22, 12, 12, 1, 1, 1, 1, 1, 140, 1, 1, 158, 1, 1, 1, 1, 159, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 1, 1, 142, 1, 1, 158, 1, 1, 1, 1, 159, 1, 1, 1, 140, 1, 1, 1, 158, 1, 163, 1, 1, 1, 159, 1, 1, 140, 1, 1, 1, 163, 1, 1, 1, 1, 1, 140, 1, 1, 1, 1, 1, 1, 1, 1, 140, 1, 1, 163, 1, 1, 163, 1, 1, 1, 1, 1, 1, 1, 169, 1, 1, 1, 158, 1, 1, 163, 1, 1, 1, 159, 1, 1, 169, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 142, 1, 1, 158, 1, 163, 1, 1, 1, 159, 1, 1, 140, 1, 1, 158, 1, 163, 1, 1, 1, 159, 1, 1, 140, 1, 1, 1, 1, 158, 1, 163, 1, 1, 1, 159, 1, 1, 1, 140, 1, 1, 158, 1, 1, 1, 1, 175, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 1, 178, 1, 1, 169, 1, 1, 1, 1, 1, 158, 1, 1, 163, 1, 1, 1, 159, 1, 1, 169, 1, 1, 1, 1, 1, 158, 1, 1, 163, 1, 1, 1, 159, 1, 1, 169, 1, 1, 1, 1, 1, 163, 1, 1, 1, 1, 173, 165, 165, 12, 1, 12, 177, 1, 1, 1, 1, 1, 166, 166, 166, 160, 1, 1, 1, 164, 166, 170, 176, 1, 1, 1, 1, 164, 164, 1, 1, 162, 160, 173, 164, 168, 181, 172, 181, 1, 1, 179, 1, 172, 161, 164, 1, 1, 1, 1, 164, 1, 167, 1, 1, 1, 12, 1, 182, 1, 171, 1, 1, 1, 171, 170, 174, 180, 162, 173, 1, 1, 1, 1, 1, 1, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 184, 185, 184, 184, 185, 184, 184, 184, 184, 186, 186, 184, 184, 185, 184, 185, 184, 184, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 188, 12, 1, 12, 12, 12, 12, 1, 12, 12, 12, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 201, 1, 203, 204, 202, 201, 201, 1, 1, 207, 1, 208, 206, 1, 12, 1, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 219, 201, 201, 201, 201, 219, 1, 1, 1, 1, 222, 223, 221, 1, 1, 1, 1, 1, 1, 225, 225, 1, 1, 1, 225, 225, 227, 228, 226, 1, 230, 1, 1, 1, 1, 12, 236, 237, 238, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 205, 209, 1, 1, 1, 1, 157, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 233, 1, 1, 1, 200, 1, 1, 1, 1, 244, 1, 1, 241, 1, 1, 1, 1, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 191, 216, 1, 1, 1, 212, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 198, 1, 1, 1, 1, 1, 1, 1, 217, 1, 1, 1, 1, 232, 1, 1, 1, 1, 183, 1, 220, 1, 215, 1, 1, 1, 218, 1, 1, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 196, 1, 12, 1, 1, 12, 1, 1, 1, 1, 199, 1, 1, 1, 214, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 12, 1, 1, 245, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 231, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 190, 12, 1, 1, 1, 193, 12, 1, 1, 1, 1, 1, 1, 1, 235, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 192, 1, 1, 1, 1, 1, 1, 1, 240, 1, 1, 1, 197, 1, 1, 1, 213, 1, 12, 1, 229, 210, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 217, 1, 1, 1, 1, 195, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 187, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 211, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 242, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 12, 1, 243, 1, 1, 12, 1, 1, 1, 1, 194, 1, 1, 1, 211, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 12, 1, 1, 1, 234, 1, 1, 1, 189, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 224, 1, 1, 1, 12, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 239, 1, 1, 12, 1, 1, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 255, 0, 0, 0, 0, 0, 256, 0, 0, 0, 0, 0, 0, 1, 12, 1, 1, 1, 260, 1, 1, 1, 0, 261, 258, 259, 1, 1, 1, 1, 1, 1, 266, 1, 268, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 264, 1, 1, 1, 1, 1, 270, 1, 1, 12, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 269, 1, 1, 1, 12, 1, 1, 1, 1, 265, 1, 1, 1, 263, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 267, 1, 1, 1, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 1, 12, 1, 1, 1, 1, 12, 1, 1, 276, 1, 13, 1, 1, 1, 12, 12, 273, 274, 1, 1, 1, 1, 275, 1, 1, 12, 1, 1, 1, 1, 1, 1, 1, 278, 1, 1, 12, 16, 1, 1, 1, 1, 1, 1, 279, 1, 1, 1, 277, 12, 12, 1, 1, 1, 1, 1, 1, 1, 1, 279, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 288, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 292, 292, 1, 0, 0, 0, 0, 0, 1, 12, 0, 0, 0, 0, 0, 0, 0, 0, 184, 1, 297, 298, 1, 12, 1, 1, 1, 1, 12, 300, 1, 1, 299, 1, 1, 302, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 307, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 12, 1, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 12, 0, 319, 0, 0, 320, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 1, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 336, 1, 1, 1, 1, 1, 1, 0, 0, 62, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 344, 0, 0, 0, 0, 0, 0, 0, 0, 0, 346, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 362, 362, 363, 362, 0, 1, 211, 1, 1, 13, 358, 1, 356, 0, 0, 0, 0, 0, 0, 0, 359, 1, 1, 364, 1, 241, 1, 1, 1, 1, 357, 1, 1, 354, 1, 360, 1, 352, 1, 361, 1, 353, 1, 1, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 12, 355, 355, 1, 1, 1, 200, 1, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 12, 1, 1, 1, 1, 351, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 367, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 302, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 407, 407, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 399, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 1, 375, 386, 1, 1, 374, 409, 1, 380, 1, 1, 372, 404, 1, 1, 390, 371, 376, 1, 1, 1, 383, 414, 392, 1, 1, 1, 1, 1, 1, 393, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 402, 406, 0, 0, 85, 1, 1, 0, 400, 377, 413, 378, 381, 388, 1, 403, 0, 1, 0, 85, 397, 395, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 416, 1, 1, 387, 1, 85, 1, 0, 1, 1, 1, 419, 1, 0, 0, 85, 394, 0, 1, 373, 1, 1, 1, 0, 1, 1, 396, 1, 0, 1, 1, 1, 0, 1, 421, 384, 1, 1, 0, 1, 0, 0, 412, 0, 1, 1, 1, 85, 405, 1, 1, 401, 398, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 379, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 411, 0, 85, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 415, 1, 1, 1, 0, 0, 418, 0, 0, 0, 1, 391, 1, 0, 85, 417, 1, 0, 0, 0, 0, 420, 1, 1, 0, 0, 1, 0, 1, 0, 389, 0, 385, 0, 1, 1, 1, 0, 1, 1, 0, 408, 382, 410, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 12, 1, 1, 1, 12, 436, 436, 1, 1, 12, 12, 1, 436, 1, 1, 12, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 448, 1, 1, 0, 1, 1, 1, 1, 241, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 466, 466, 1, 1, 0, 0, 352, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 479, 1, 478, 1, 1, 1, 1, 1, 1, 1, 1, 1, 483, 1, 12, 12, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 491, 1, 1, 1, 493, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 490, 1, 485, 1, 1, 1, 1, 472, 1, 1, 1, 1, 1, 1, 1, 1, 486, 12, 1, 1, 1, 1, 492, 1, 1, 1, 487, 481, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 352, 1, 469, 1, 1, 12, 489, 1, 1, 352, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 474, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 492, 1, 1, 1, 1, 352, 1, 488, 1, 1, 1, 482, 476, 1, 1, 1, 1, 1, 477, 1, 494, 480, 1, 1, 1, 1, 1, 475, 1, 1, 1, 1, 1, 1, 1, 1, 1, 470, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 484, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 473, 1, 1, 1, 1, 1, 471, 1, 255, 495, 1, 1, 1, 1, 1, 12, 1, 1, 1, 1, 12, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 0, 501, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 12, 1, 70, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 505, 0, 505, 505, 505, 505, 505, 505, 505, 0, 505, 505, 505, 505, 505, 1, 505, 505, 505, 0, 505, 505, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 510, 509, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 514, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 507, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 508, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 516, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 505, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 513, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 506, 0, 0, 517, 512, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 511, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 505, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 506, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 505, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 515, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 527, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 235, 235, 1, 531, 1, 1, 1, 530, 1, 1, 1, 1, 1, 526, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 528, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 532, 1, 1, 529, 1, 1, 1, 1, 1, 1, 1, 1, 407, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 533, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 544, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1, 12, 1, 547, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 12, 12, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 62, 1, 1, 12, 12, 12, 12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 566, 1, 1, 1, 1, 1, 1, 1, 567, 1, 1, 1, 1, 1, 1, 1, 565, 1, 1, 1, 12, 1, 1, 569, 274, 1, 1, 1, 12, 12, 1, 1, 12, 1, 12, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 573, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 579, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 138, 1, 12, 584, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 113, 1, 1, 1, 12, 1, 1, 1, 1, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 589, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 150, 1, 1, 1, 263, 1, 1, 12, 33, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 614, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 255, 1, 363, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 619, 1, 1, 1, 1, 0, 621, 0, 85, 0, 620, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 12, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 628, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 623, 623, 0, 627, 625, 623, 623, 623, 623, 623, 629, 623, 623, 633, 623, 623, 623, 623, 623, 623, 623, 623, 623, 623, 630, 627, 623, 623, 627, 623, 623, 623, 623, 623, 623, 623, 623, 623, 623, 623, 623, 623, 625, 623, 623, 623, 623, 623, 631, 623, 623, 623, 623, 623, 623, 0, 0, 0, 1, 632, 1, 1, 1, 1, 626, 1, 1, 1, 1, 1, 624, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 12, 637, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1, 12, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 12, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 12, 1, 1, 12, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 102, 67, 316, 342, 447, 575, 0, 4, 71, 271, 290, 318, 343, 369, 423, 449, 0, 538, 559, 576, 639, 9, 0, 63, 94, 433, 445, 465, 617, 0, 536, 558, 572, 654, 0, 33, 6, 0, 500, 539, 644, 602, 73, 0, 7, 321, 291, 424, 502, 452, 578, 85, 640, 0, 618, 345, 454, 504, 9, 111, 324, 545, 6, 33, 0, 347, 85, 426, 85, 522, 10, 6, 137, 284, 310, 0, 655, 549, 0, 605, 0, 66, 6, 6, 287, 101, 2, 468, 434, 446, 638, 0, 6, 0, 6, 322, 109, 6, 603, 540, 580, 0, 503, 425, 308, 323, 8, 74, 110, 641, 583, 427, 348, 335, 455, 152, 77, 326, 587, 550, 643, 606, 370, 365, 518, 6, 78, 155, 11, 311, 285, 562, 588, 607, 554, 592, 612, 653, 39, 6, 296, 330, 368, 340, 253, 33, 568, 595, 253, 44, 251, 301, 331, 341, 442, 459, 520, 309, 0, 76, 604, 0, 439, 453, 334, 85, 283, 85, 0, 622, 586, 543, 328, 457, 85, 428, 422, 0, 0, 0, 9, 597, 613, 252, 0, 460, 443, 571, 556, 615, 657, 91, 253, 45, 332, 431, 461, 611, 0, 551, 329, 312, 85, 250, 86, 30, 425, 33, 6, 429, 366, 339, 646, 634, 564, 591, 553, 0, 294, 87, 33, 441, 458, 0, 33, 462, 0, 254, 635, 557, 9, 444, 463, 253, 284, 92, 257, 636, 616, 599, 521, 464, 432, 286, 262, 93, 61, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 662, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 450, 0, 0, 0, 0, 0, 0, 0, 0, 88, 0, 135, 0, 0, 546, 590, 0, 0, 0, 0, 0, 0, 0, 29, 0, 593, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 450, 0, 0, 0, 0, 542, 0, 293, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 282, 0, 0, 0, 0, 0, 0, 0, 659, 0, 0, 0, 0, 0, 658, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 430, 0, 0, 0, 523, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 534, 0, 0, 0, 0, 0, 0, 440, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 246, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 555, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 535, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 305, 317, 0, 0, 0, 0, 0, 570, 313, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 552, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 496, 0, 0, 0, 350, 0, 0, 0, 0, 80, 0, 289, 0, 0, 0, 0, 0, 0, 25, 0, 0, 0, 0, 610, 0, 0, 0, 0, 642, 561, 0, 0, 0, 0, 280, 0, 0, 0, 0, 0, 0, 498, 0, 0, 519, 0, 0, 0, 0, 0, 64, 0, 0, 0, 303, 60, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 81, 0, 0, 0, 0, 0, 0, 0, 282, 0, 0, 0, 0, 0, 315, 652, 0, 75, 0, 0, 0, 0, 0, 0, 0, 0, 0, 661, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 156, 0, 314, 0, 0, 0, 0, 0, 0, 609, 0, 0, 0, 0, 0, 0, 563, 0, 0, 0, 0, 0, 0, 0, 0, 0, 608, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 65, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 248, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 90, 0, 541, 0, 0, 0, 0, 0, 596, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 90, 89, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 525, 0, 524, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 295, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 497, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 325, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 577, 0, 0, 0, 0, 0, 0, 0, 0, 333, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 72, 272, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 90, 0, 648, 0, 0, 594, 0, 0, 0, 0, 0, 0, 0, 0, 0, 281, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 651, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 560, 0, 0, 0, 90, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 537, 0, 656, 0, 0, 467, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 438, 0, 0, 0, 585, 0, 99, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 34, 0, 0, 0, 0, 0, 0, 32, 98, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 327, 0, 0, 0, 249, 0, 0, 0, 0, 0, 0, 600, 0, 0, 0, 0, 136, 0, 0, 0, 0, 0, 601, 0, 0, 0, 0, 0, 0, 0, 450, 456, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 435, 0, 349, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 306, 0, 0, 337, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 574, 0, 0, 0, 451, 0, 0, 437, 0, 0, 0, 0, 0, 0, 645, 0, 0, 0, 581, 0, 0, 96, 0, 582, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 548, 499, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 31, 0, 0, 31, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 304, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 450, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 650, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 649, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 660, 0, 0, 0, 0, 0, 598, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 338, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 647, 0, 0, 247, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 665, 665, 665, 665, 665, 665, 665, 664, 666]);
    var labelText = "orgmilcomschnetedugovdrrformsfeedbackofficialaccoorgmilschnetgovmagazinemediaunioncargopilotgroupcaarespressworksaerodromeworkinggroupair-traffic-controlaircraftaccident-preventioneducatormarketplaceambulanceinsurancecateringairportrepbodyenginesoftwaremodellingair-surveillanceconsultingchartertrainermaintenanceservicesdesignflightskydivingfreightassociationstudentgroundhandlingdgcafuelclubtaxicrewshowballooningexpresstraderbrokerauthoragentsairtrafficjournalistsafetyconsultantmicrolightaccident-investigationparachutingequipmentproductionfederationrecreationscientistnavigationengineertradingglidingleasingresearchpassenger-associationentertainmentparaglidinghangglidingaerobaticrotorcraftemergencycertificationgovernmentaeroclubexchangelogisticschampionshiphomebuiltcouncilconferencecontrolairlinecivilaviationjournalorgcomnetedugovcoorgcomnomnetobjofforgcomnetuwukiloappsframerorgmilcomnetedugovcoradioorgcomnetcommuneedogpbcoitgvorgedugov*spreviewfrontendrelayononstagingauthcloudsandboxupid*mtls*privatelinktypedreamdeveloperbravemochawindsurfaivenmirenupsunwnextbegetngrokclerkwale2bwebcsbrunputercrbtsflutterflowcloudzyrospawnbasesliplanemodelenceshiptodaymagicpatternsnetlifyondigitaloceanrailwayhostedclaudehasurabotdashretoolvercelgithubluyanigadgetreplitcloudflaretelebitedgecomputeevervaultexponyatnoopencrpplxzeaburwasmerframerzeropsrocketpreviewconvexmedusajsspritesagilevibesonherculeseasypanelstreamlitglideossnowflakemesserliloginlinehackclubcodepennorthflankbase44corespeedleapcellngrok-freeclerkstagelovableon-fleek*us-west-3ap-south-2us-central-2us-central-1eu-central-1ap-south-1us-west-2us-east-2eu-north-1ap-north-1us-west-1us-east-1*rcloudintsegorgmilcomgobbetnetintedugovturmusicasenasamutualcoopv6dnsip6uriurnin-addre164homeirisgovdixdaemoncloudnssthwien*inexexkunden4accogvormymyspreadshop4lima2ixortsinfofuturecmsfuturehosting12hpprivfuturemailinglima-cityfunkfeuer123webseitednshomemelmyspreadshopcloudletswasantqldvicactnswtascatholicwasaqldvictasidwasantozqldorgcomvicasnactnetedugovnswtasconfcomairflowlambda-urltransfer-webapptransfer-webappairflowtransfer-webapptransfer-webapp-fipstransfer-webappeu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1mx-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2ap-east-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1privatenotebookstudiolabelingnotebookstudionotebooknotebook-fipslabelingnotebookstudionotebook-fipsnotebookstudio-fipsnotebook-fipsnotebookstudionotebook-fipsnotebookstudioeu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2experimentsus-gov-west-1us-gov-east-1ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1onrepostsagemakercopporgmilcompronetintedugovbiznameinfoshoprsorgmilcomnetedugovbrendlyresolvenzauscotvstoreorgcomnetedugovbizinfoidacaicoittvorgmilcomschnetedugovinfocloudezproxysiteacmymyspreadshopkuleuvenwebhostingtransurl123websitecloudnsinterhostsolutionsddns5476103298edgfacbmlonihkjutwvqpsryxzbarsycoororgcomedumyftpno-iporxcloud-ipfor-somemmafanfor-morewebhopselfipjozidyndnscloudnsdscloudfor-thefor-betteractivetrailcoeconorestooteorgcomeconeteduassurmoneyafricaarchitectesrestaurantloisirstourismavocatsinfoagrounivcoorgcomnetedugoviatvdeportesaludtksatorgmilcomwebgobnetinteducienciaboliviarevistacooperativaempresanombreindustriamusicapatriamedicinademocraciapoliticapuebloindigenaplurinacionalarteblogwikiinfoagrotransportenoticiasprofesionalacademiaeconomiaecologiamovimientotecnologianaturalpagesappsgroksailsimplesitecepesebamapadfmgalampbacscpirngorotomtrjspaprrprrsesmscepesebamapadfmgalampbacscpirngorotomtrjspaprrprrsesms*biaamfmtcmptvfeirasampajampanatalbelemananiradiog12medindfndbmdtrdthepoaggfjdfdefinfenflegsegongengcngorgzlgslglogppgmillelqslcimcomnomadmjabimbbibbsbabcrectecsjcetcpscpvhudieticriapipsiecnbiorioecogeoteoodoproatoartfstmatvetdetbetnetcntnotfotgrueduajuespappreptmpemparqsrvadvdevgovntrturagrjorfarjusmusdesvixxyzcozfozslzbhzmaringasantamariacampinagrandegoianiasorocabafloripasaobernardocuritibaboavistarecifeaparecidasaogoncasalvadorcuiabamorenamacapalondrinacontagemsocialfortalmaceioleilaoosascoriobranconiteroi9guacutcheblogflogvlogwikitaxicoopmanauspalmascaxiasjoinvillebaruericampinassantoandreribeiraoriopretoweorgcomnetedugovv0windsurfshiptodaycloudsitecoaccoorgnetgovofmilcomgovmediatechzacoorgcomnetedugsjgovmydnspenfnlabnbmbgcbcqconcontnuyksknsmyspreadshopno-ipawdevboxbarsyonidatemfuinabusavinstanceseceuguukussryzespawncsxcloud-ipmyphotosfantasyleaguetwmailcleverappsscrappingccwucloudnsftpaccessgame-serverccgovobjectsrmalpgcust*svcalp1aeappenginermalpgmyspreadshop4lima2ixsquare7cloudscale123websitefirenet12hpflowgotdnslinkyard-cloudcloudnslima-citydnskingobjectstorageedaccogoorusorgcomnetintedua\xE9roportxn--aroport-byaassogouvcomilgobgovcloudnses-1eu-west-1us-east-1euvipit1eurarubait1s3lbwebsites3websiteru-spbru-mskelasticcsrunstnukukcaukusnl-ams-1fr-par-1fr-par-2functionsnodess3ddlwhmrdbfnck8sifrs3-websitecockpitscblmgdbdtwhkafkpubprivs3ddlwhmrdbk8sifrs3-websitecockpitscblmgdbdtwhkafks3ddlrdbk8sifrs3-websitecockpitscblmgdbdtwhkafkk8sscalebookpl-wawfr-parnl-amsbaremetalsmartlabelinginstancesdechk2kuleuvenlaravelvoorloperurownoxazapscwhstgrvaporonline-serverobservablehqelementorantagonistreclaimjoteluluencowaydiademjelasticmatlabmagentositetrendhostingaxarnetjenv-arubajelejoteravendbemergenttrafficplexconvexkeliwebserveboltbegetcdnstaticson-rancherprimetelonstackitunison-servicesdnshomelinkyardbarsyjelecloudnscocomnetgovmycn-northwest-1cn-north-1s3s3-accesspoints3-websites3s3-accesspointrdsdualstacks3-deprecatedemrappui-prods3-websiteemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspoints3s3-accesspointrdsdualstackemrappui-prods3-websiteemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicn-northwest-1cn-north-1cn-northwest-1ebcomputeelbcn-north-1airflowcn-northwest-1cn-north-1oncn-northwest-1cn-north-1amazonawssagemakeramazonwebservicesdirectasgdsdhehahljlnmhbacscahqhshhihnlnynsnmofjbjzjxjtjhkcqtwgsjssxnxjxgxxzgz\u7DB2\u7D61\u7F51\u7EDC\u516C\u53F8orgmilcomnetedugovxn--55qx5dcanva-appsxn--io0a7iquickconnectcanvasitekhsjxn--od0algcanva-codemyqnapcloudsrvrlessclustersrealtimestorageleadpagescarrdcrdorgmilcomnomnetedugovhidnssupabaserdpareplmypiumsoxmitotaplpagesfirewalledreplitowodevwebview-assetsvfswebview-assetss3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicloud9eu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1s3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicloud9consent-portals3s3-accesspointdualstackanalytics-gatewayemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websiteemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspointdualstackemrappui-prods3-websiteemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspointdualstacks3-deprecateds3-websitebedrock-agentcores3-object-lambdaexecute-apibedrock-agentcores3s3-accesspoints3-websites3-accesspoint-fipss3-fipss3s3-accesspointdualstackemrappui-prods3-websites3-accesspoint-fipsaws-cloud9s3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websites3-accesspoint-fipss3-fipsemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstacks3-deprecatedanalytics-gatewayemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9vfss3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicloud9eu-west-3ap-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1mx-central-1me-central-1ca-central-1il-central-1ap-northeast-1us-northeast-1ap-southeast-1me-south-1af-south-1ap-south-1ap-southeast-7us-west-2eu-west-2ap-east-2us-east-2ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1mrapaccesspoints3s3-accesspointdualstacks3-deprecatedanalytics-gatewayemrappui-prods3-websites3-accesspoint-fipsaws-cloud9s3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstacks3-deprecatedanalytics-gatewayemrappui-prods3-websites3-accesspoint-fipsaws-cloud9s3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websites3-accesspoint-fipss3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apis3eu-west-3ap-south-2eu-south-2computes3-ap-northeast-2elbrdss3-ap-east-1s3-sa-east-1s3-us-gov-west-1s3-eu-central-1s3-ca-central-1eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3s3-website-us-west-2s3-website-eu-west-1s3-external-1eu-central-1me-central-1ca-central-1il-central-1s3-us-west-1s3-eu-west-1s3-website-sa-east-1s3-website-ap-southeast-2ap-northeast-1ap-southeast-1s3-us-west-2s3-eu-west-2me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2us-east-2s3-website-ap-southeast-1s3-1s3-globals3-ap-northeast-3eu-north-1airflowap-southeast-2s3-us-gov-east-1s3-fips-us-gov-east-1s3-me-south-1s3-ap-south-1ap-northeast-2s3-website-us-west-1ap-southeast-5s3-eu-north-1s3-ap-southeast-1s3-website-us-gov-west-1compute-1s3-eu-west-3us-gov-west-1s3-website-ap-northeast-1us-gov-east-1s3-fips-us-gov-west-1s3-website-us-east-1s3-ap-southeast-2ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1s3-us-east-2s3-ap-northeast-1authauthauth-fipsauth-fipseu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1mx-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2ap-east-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1eu-west-3eu-south-2ap-southeast-3eu-central-1ca-central-1ap-northeast-1ap-southeast-1ap-south-1us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5eu-west-1us-east-1ap-east-1sa-east-1csrframeservicesbuilderstg-builderdev-builder*ociocpocsazuregcpawsdemoinstanceeu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1previeweu-4us-4us-1eu-1us-2eu-2us-3eu-3appss3-websitekrkrobjectprivateobjectkrkrskrkrsobjectkrprivateobjectkr-privatecomputepaasrag-cloudrag-cloud-chjcloudjcloud-ver-jpcdemonodebalancermembersipeuxvsoncillaocelotonzayalilynxsphinxfentigercustomercaracalsgkrobjectstoragedesgkrusobjectkrkr-naverkr-naver-devkrprivatewebsiteobjectkr-naverkr-privatekr-naver-devjpjpkrjp4jp5s3-website-jpjpkrjp4jp5objectprivateobjecto365cloudstaticxendevapp001testcode-builder-stgplatformmediasiteprojedrydpagesjsx0desazacncoitrueu4uhkukgrbrushatenadiarymyspreadshopfrom-flfrom-wvwebspace-hosttheworkpchatenablogcursorusercontentservesarcasmapplinzisakuratanwixsitefin-ncloudstoragegov-ncloudstorageappchizigiizeis-into-carsdnsiskinkyadobeaemcloudis-a-therapistpgfogmyvncdojinis-an-actress1kappfldrvkozowqa2jpnmexprgmrfirewall-gatewaydynnscafjsfbsbxooguyfrom-gawoltlab-demois-a-anarchistwiardwebteaches-yogadattowebtb-hostinglive-websiteservegamegotpantheonfrom-nhsubsc-payfrom-ohvipsinaappfrom-cadyndns-officeztna-dingtalkhomelinuxfrom-mahercules-appservebbsstreakusercontentfrom-okfrom-wyfastly-terrariumis-a-llamaqualyhqportalserveexchangeon-vaporvivenushopciscofreakgrayjayleaguesmetaaiusercontentfrom-iais-a-libertariansaves-the-whalestaveusercontentyolasiteoperaunitepoint2thisis-a-catererclaudeusercontentlinodeusercontentfrom-vagithubusercontentsells-for-lesshosteurcanva-appsplaystation-cloudddnsfreefrom-pafrom-prfrom-waddnskingoutsystemscloudhotelwithflightmydattois-a-nascarfanmydbserverminiserverdamnserverservehumouris-a-playerfrom-nvfrom-nmemergentagentgentappsamplifyappfrom-kyis-an-accountantnfshostserveircfrom-akpythonanywherestackhero-networkpostman-echolikescandydyndns-mailobservableusercontentserveftpfreeboxosfrom-utcdn77-storageamazonawsneat-urlnclouddyndns-serverlinodeis-a-teacherfrom-vtgleezemythic-beastsus1-pleniteu1-plenitla1-plenitpaywhirlservecounterstrikejdevcloudhealth-carereformis-into-animegoogleapisis-a-painterafricaisa-hockeynutatmetais-an-actora2hostedis-a-democratdatadetectest-le-patrondigitaloceanspacesis-a-designeris-a-hunterlinodeobjectstemp-dnsissmarterthanyoufrom-arsimplesiteevennodetownnews-stagingis-a-liberalgooglecodejelasticservemp3qualyhqpartnerdyndns-free1cooldnsest-a-la-masiondrayddnsdynuddnsfrom-orfrom-miis-a-bloggerfrom-himydobisscanvacodeis-an-engineerest-a-la-maisonupsunappdevinappswafflecellmyasustorwpenginepoweredfrom-ctservep2psame-appmyshopblocksthingdustdatalikes-piediscordsezis-with-thebandlpusercontentis-leetshopitsite3utilitiesis-a-personaltrainersinaappladeskis-a-cheflogoipselfipbase44-sandboxnospamproxyalibabacloudcsmesswithdnsauthgearappsiamallamawithgooglelutrausercontentmochausercontentframercanvasmytabitdyndns-homew-credentialless-staticblitzcpserverdiscordsaysis-a-nurseappspotatlassian-isolated-3premotewdfrom-mtwixstudiocode0emm180rmyactivedirectoryawsappsmytuleapdnsabrpolyspaceqbuserrenderbuiltwithdarkboutirgotdnsabrdnsdopaascanva-hosted-embedawsglobalacceleratorhomesecuritypcmyiphostditchyouripclever-clouddyndns-ipon-aptibleis-a-musicianhosted-by-filessecuritytacticsappspaceusercontenthomeunixstrapiappsame-previewcf-ipfsmycloudnaselasticbeanstalkis-certifieddontexistkasserverik-serverdrive-platformatlassian-3pfirebaseappncpstorageherokuappawsapprunnerbarsycenteris-a-cubicle-slaveservehttpmyshopifyis-a-guruquicksytessiiitesorsitesmagicpatternsappis-a-cpameteorappfrom-wiis-a-rockstarbumbleshrimpdattolocaldatabricksappsreadthedocs-hostedfrom-rifamilydsdyndns-picsmyoxypagesplesknsbplaceddnsaliasdynaliasdyndns-remotedoomdnsip-ddnsblogdnsis-a-doctorroutingthecloudamazoncognitobarsyonlinedsmynasddnsgurucloudflare-ipfsdeus-canvasfrom-idsmushcdnpagespeedmobilizerdyndns-at-homeunusualpersonhosted-by-previderis-a-republicandyn-o-saurstreamlitappworkisboringonthewificprapidqualifioappis-uberleetis-slickgetmyipwpdevcloudtypeformdyndns-at-workgentlentapismynascloudw-corp-staticblitzfrom-ingeekgalaxyservebeerfrom-mdonrenderspace-to-rentaivencloudappspacehostedwafaicloudcodespotblogspotatlassian-3p-us-gov-modfrom-ndfrom-msis-a-techieis-a-studentcustomer-ociis-a-photographerdurumisfrom-ksmassivegriddyndns-wikiis-an-entertaineris-a-hard-workermysecuritycamerafrom-mnrackmazedyndns-blogis-a-bulls-fanwritesthisblogfreemyipsimple-urlfrom-sdninjaneer-sitesreservdauthgear-stagingest-mon-blogueuris-into-gamesrice-labsxtooldevicesakurawebis-an-anarchistoraclecloudappsdyndns-worksells-for-urhcloudfrom-dcfastvps-serverwpmucdnis-a-geekscrysecfrom-txis-into-cartoonsmodelscapetrycloudflarelocaltonetstreak-linkbalena-devicesfrom-njforgeblocksfreebox-oswebadorsitefrom-ncdoesntexisthobby-sitestreaklinkshomesecuritymacownprovidertuleap-partnersdattorelaywphostedmailservequakeis-a-socialistservehalflifepivohostingdynuhostingquipelementsw-staticblitzdyndns-webfrom-deproject-studyis-not-certifiedhercules-devis-a-financialadvisoramazonlightsailservepicsis-a-greenloseyouripfrom-ilwithyoutubemwcloudnonprodwiredbladehostingdnsdojofrom-tnpixolinomyqnapcloudncloudstorageis-an-artisthostedpiis-a-landscaperauiusercontentoaiusercontenton-forgeis-a-conservativedreamhostersnet-freaksapps-1and1is-goneencoreapifastly-edgefrom-nesalesforcefrom-scdeployagentoraclegovcloudappsfrom-alis-a-lawyercechirevultrobjectsstufftoreadisa-geekddnsgeeklovableprojecttry-snowplowfrom-moblogsyteis-a-bookkeepernogmyforumravendbmyboxdeelementoredsaacficogoorinforgcomgobnatneteduidstoreorgcomnetintedudevnomepublorgcomneteduathgovtestscalculatorspaynowinfoquizzesresearchedcloudnsfunnelsassessmentsjscaleforcetmacltdorgmilcompronetgovbizpresseklogesrsccloudcustomfltusrcloude4corealmgovmunicontentproxy9metacentrumdyndyndyndnsdynpagespages-researchitionoccustomercomymyspreadshopipv64diskussionsbereich4limacomrubgov2ixfirewall-gatewayddnssspdnsbarsykeymachinesquare7myhome-serverspeedpartnercommunity-proschuldockxenonconnectg\xFCnstigliefernbwcloud-os-instancedyndnssecmy-routerxn--gnstigliefern-wobin-butterl-o-g-i-nisteingeekin-dslin-berlinin-brbfuettertdasnetzleitungsenin-vpnlcube-serverdyn-ip24logoipdyn-berlinruhr-uni-bochum12hpgoipsrvdnsfruskygit-repossvn-reposinternet-dnsg\xFCnstigbestellenhome-webserverxn--gnstigbestellen-zvbbplacedheimdnscosidnswebspaceconfiglima-citydyndns1istmeinvirtualuserschulplattformmy-gatewayddnsseclebtimnetztest-iservmein-iservvirtual-userhome64iservschuletaifun-dnstraeumtgeradeschulserverdynamisches-dns123webseitednshomehs-heilbronndnsupdaterbssgraphicdwadpdwdaepeweaawapaafpfwfabwbpbacwcpcciwebuserapiobjectssites*teamst3r2lpabymebravepanelngrokiservstglclcrmerpflypagesbarsyvivenushoplocalcertlocalplayerbearbloggatewaydeno-stagingis-not-ais-a-goodbotdashvercelmocha-sandboxplatter-appreplitgithubpreviewworkersinbrowserevervaultis-ahrsndenoxmitmodxmyaddrstorageapipayloadgrebedocruncontainersreliantlabsstgstagelclstageloginlineis-a-fullstackcodepenreliantpreviewleapcellngrok-freeis-coolpagelemonstoragewebharemediatechlibp2pdiscoursecomyspreadshopstoreregbiz123hjemmesidefirmcoorgcomnetedugovsldorgmilcomwebgobartnetedugovtmorgpolcomsocartnetedugovassoagrondiscoodontk12medcuegyecpaabgengorgmilgalsaltulcomadmesmgobpubdocmonfindgnriouioproartlatvetnetfotedulojgovntrturibrbarxxxofficialbasechefprofmktgpsictechinfoarqtcontdentrrpppsiqgit-pagesritmedfieorgcomlibprieduaipgovriikmeactvsportorgmilcomscieunnetedugovnameinfopintouchtawktotawkmyspreadshoporgcomnomgobedu123miwebcomputeorgcomnetedugovbiznameinfocognito-idptransfer-webappeusc-de-east-1onjelasticnxaspdnsbarsydirectwpdeuxfleurstransurldogadoprvwcloudnsamazonwebservicesdnshomeuserpartycokoobinmkmspaceviewfidymyspreadshopalandkapsiikixn--hkkinen-5wacloudplatformh\xE4kkinen123kotisivuidacorgmilcompronetedugovbiznameinforadioorgcomneteduusercocomexperts-comptablestmmyspreadshopgretaprdcomnomynhccifbxoshuissier-justicenotairesaeroportfreeboxoson-webavocatassoportgouvkdnschirurgiens-dentistes-en-franceavouesfbx-os123sitewebveterinairechirurgiens-dentistespharmacienchambagrimedecinfreebox-osdediboxgoupilemszicpyicpvicppleysheezypagesedugovcnpyorgcomcybllcpvtnetedugovtnxonlineschoolddnsdaemond6atcopanelorgnetplybotdashstackitkaasorgmilcomnetedugovbizmodltdorgcomedugovcoorgcomneteduappwriteacorgcomnetedugovcloudtranslateusercontentorgcomnetedumobiassoorgcomnetedugovbarsysimplesiteindorgmilcomgobneteduorgcomwebnetedugovguaminfonxhra\u6559\u80B2\u654E\u80B2\u7DB2\u7D61\u7F51\u7D61\u7EC4\u7E54\u7D44\u7E54\u7F51\u7EDC\u7DB2\u7EDC\u7EC4\u7EC7\u7D44\u7EC7\u516C\u53F8\u653F\u5E9C\u500B\u4EBA\u4E2A\u4EBA\u7B87\u4EBAltdorgcomincneteduidvgovxn--uc0ay4axn--55qx5dxn--mk0axixn--io0a7ixn--uc0atvxn--zf0avxxn--lcvr32dxn--od0algxn--wcvs22dxn--gmqw5axn--od0aq3bxn--mxtq1mxn--ciqpnxn--tn0agxn--gmq050iorgmilcomgobnetedufngocdnappvoatiiservwp2tempurlmircloudfreesitewpmudevmyfastgadgetcloudaccessjeleambahalfboltfastvpsemergenteasypanelopencraftizcombrendlynamefromrtpersoadultmedorgpolrelcomproartnetedufirminfoassoshopcoopgouvtmcomediahotelforumvideosportorgsexagrargameslakaseroticaerotikatozsdereklamcasino2000filmsuliinfoboltshopprivnewsszexcityutazasjogaszkonyveloingatlaneacaicogoormy\u1B29\u1B2E\u1B36milwebschnetkopbizzonedesaponpesxn--9tfkymyspreadshopgovmytabittabitorderravpageaccok12idforgnetgovmuniltdplcaccotttvorgcomnetmeca6g5gpgamubacaicniocoukuptverdruscsdelhiindorgmilcomwebnicfingenpronetintedugovresbizbiharbarsyinternetbusinessschooltravelsupabasealumnigujaratfirminfoaeropostbankcoopindevscloudnsno-ipbarsybarrell-of-knowledgebarrel-of-knowledgensupdategroks-thisdnsupdatefor-ourknowsitalldvrcammittwalddynamic-dnsv-infowebhopselfipdyndnshere-for-moreilovecollegemayfirstforumzcloudnsmittwaldservertypo3servergroks-theeusekd1cdndyndnsidrawsainaueuapjpusstagemocksysdevicesclientcustreservdcustdevdisrecprodtestingcowzbeebyteutwenteboxfusebravepstmndedynngrokorgmilcomnomnetedugovqcxqzzbarsythingdustmo-siemensrb-hostingfh-muenstergitbookbluebitecloudbeesusercontentnodeartterramindkiloappsforgerockdarklangresinstagingapigeebubbleb-datascryptedhypernodedappnodepantheonsitegitlabgithubkeeneticvirtualservercleverappshostyhostingon-rioedugitticketstelebitwixstudioon-k3sicp0icp12038jeleqotolairbubbleappsmyaddrstolosmyrdbxwebflowdrive-platformbeagleboardhasura-applolipopdefinimavaporcloudmusicianwebflowtestazurecontainerresindevicereadthedocsloginlineeditorxmoonscalesandcatsbasicserverwebthingsbrowsersafetymarkbeebyteappbitbucketidaccovistablogorgschnetgovxn--mgba3a4f16axn--mgba3a4fraarvanedge\u0627\u064A\u0631\u0627\u0646\u0627\u06CC\u0631\u0627\u0646jclaspeziapdudcefegelemeperetevebacanatavaparasabgagfgogrgpgalclblimfmrmcbmbvbfclcmcvcrcpcchlimifibicivipirisimncnbnanenrnpntnnolomobocoaogorosopotoptvtatctbtmtltotpusulunutpspapaqsvpvvvtvavvrtrsrprgrfrcrbrarorkrvstsssbscsmsispzczbzbozen-suedtirolmyspreadshopxn--bulsan-sdtirol-nsbxn--valledaoste-ebbtrentinoaltoadigetrentin-sued-tirolxn--forlcesena-c8axn--forl-cesena-fcbxn--bozen-sdtirol-2obtriestetrentinsuedtiroltrentino-s-tirollecceudineaostesienaparmaluccapaviagenoapaduaaostamonzaabruzzoternirietiturinmilanbozenlaziofermoleccocuneonuoropratola-speziavdataaligfvgpugmolcalcamlomumbsicpmnvenvaoedugovabrsarmaremrbastoslazibxosfirenzetrentinos\xFCdtirolval-d-aostavalle-aostamessinacremonaravennatoscanatrentin-suedtirolbolognacalabriaurbinopesarofriuli-v-giuliaogliastraxn--valle-aoste-ebblaquilaandriatranibarlettasyncloudxn--valle-d-aoste-ehbaostavalleyvalled-aostatrentino-alto-adigevallee-d-aostexn--balsan-sdtirol-nsbpistoiasicilialucaniacataniaiserniaperugiabresciaveneziagorizialiguriaimperiabulsan-suedtirolbalsan-suedtirolbarlettatraniandriaxn--trentino-sdtirol-szbforl\xEC-cesenatuscanyvall\xE9e-d-aostemantovavall\xE9e-aostecasertapiemontevalleaostaval-daostafriulivgiuliatrevisoforli-cesenavall\xE9edaosteferrarapescaravald-aostatrentino-altoadigefriuli-vegiuliavallee-aostecarboniaiglesiastarantomediocampidanovalleedaostetrentinosud-tirolcampobassotrentins\xFCd-tiroltrentinos\xFCd-tirolmonzabrianzatrentino-s\xFCdtirolxn--trentino-sd-tirol-c3bpotenzacosenzavicenzaemiliaromagnavenicefrosinonemarchepordenonetrentinosued-tirolvaresemolisevall\xE9eaostefriuli-veneziagiuliabasilicatalatinaanconasavonaveronamodenabiellabolzano-altoadigepugliafoggiaumbriatrentino-stirolgenovapadovamateranovararagusapiacenzatrentinostirolvalleeaostetempio-olbiasudsardegnatrentinsudtirolmassa-carrarafriuliveneziagiuliatrentinosuedtirolandria-barletta-tranitrapanixn--cesenaforl-i8amaceratacaltanissettaascoli-picenobrindisicarraramassacagliaririmininapolivibo-valentiachietibulsan-sudtirolbalsan-sudtiroltrentino-a-adigebulsanbalsaniglesiascarboniamilanotorinoteramodell-ogliastraarezzotrentinoalto-adigerovigotrentovenetoiglesias-carboniatrentino-sud-tirolaltoadigereggio-emiliareggio-calabriasardegnatranibarlettaandriapiedmontxn--sdtirol-n2amedio-campidanotrentino-s\xFCd-tirolfriuli-vgiuliafriuli-ve-giuliaromeennaromapisa32-b16-b64-blodiastibarineencomonaplesforlicesenailiadboxosalessandriasicilytrani-barletta-andriaxn--trentin-sdtirol-7vbpesarourbinotrentinsued-tirolcesena-forliforl\xECcesenaemilia-romagnamonzaebrianzaxn--trentinsdtirol-nsbtrentinos-tiroltrentins\xFCdtirolvalledaostaolbia-tempiocampidanomediovibovalentiasassarivalle-daostalombardysud-sardegnafriulivegiuliareggioemiliamonzaedellabrianzaalto-adigevercellitrentin-sudtiroltraniandriabarlettatrentino-sudtirolascolipicenobozen-s\xFCdtirolfriulive-giuliaflorencexn--cesena-forl-mcbcarbonia-iglesiasaosta-valleycarrara-massadellogliastratrentinoa-adigexn--valleaoste-e7apesaro-urbinoxn--trentinosdtirol-7vbxn--trentin-sd-tirol-rzbxn--trentinsd-tirol-6vbtrani-andria-barlettatrentin-s\xFCd-tirolxn--trentinosd-tirol-rzbgrossetomonza-e-della-brianzas\xFCdtirolreggiocalabriatrentinoaadigetrentin-s\xFCdtirolverbano-cusio-ossolafriuliv-giuliaverbaniacampaniatrentino-aadigefriulivenezia-giuliasardiniaandriabarlettatranibarletta-trani-andriacatanzarooristanourbino-pesarocesena-forl\xECvalle-d-aostacampidano-medio123homepagesiracusatempioolbiasuedtirollombardiaavellinocesenaforl\xECtrentinofriuli-venezia-giuliabozen-sudtirolandria-trani-barlettabulsan-s\xFCdtirolbalsan-s\xFCdtirolmonza-brianzabolzanotrentino-sued-tirolbellunosalernolivornocrotonesondriodnshometrentinsud-tirolmassacarraratrentin-sud-tiroltrentino-suedtirolviterbobergamocesenaforliolbiatempiopalermobeneventoagrigentoofcoorgnetfmaitvphdengorgmilcomschnetedugovperagrikanieasukehandachitatokaiaisaikonanoharuamaobuhigashiuraowariasahiinuyamatobishimaiwakurashitarainazawatoyonegamagorimihamatoyotataharakariyayatomioguchikomakimiyoshinishiotokonamekiyosuchiryutoyohashiokazakiisshikikasugaikotakiratoeianjotogofusosetohazutsushimashinshirotakahamanisshinshikatsuhekinantoyokawaichinomiyatoyoakeodateogataakitaikawakyowahonjoogayurihonjonoshirokamiokakatagamimitanegojomeyokotekosakadaisenkazunonikahohonjyomoriyoshimisatohappoukamikoanihachirogatahigashinarusesembokufujisatokitaakitaitayanagiowanitakkomutsutsurutahirosakigonoheoirasetowadamisawanohejiaomorishingohiranairokunohehashikamitsugarushichinohehachinohenakadomarisannohekuroishisakaeisumiasahiotakiinzaiabikomatsudoyachiyomutsuzawakujukuriomigawakashiwatoganemihamanaritasakuranagaramobarahanamigawachoshishiroichoseikozakishisuikatorimidorichonankyonanfuttsuonjukufunabashinagareyamanodasosatakochuotohnoshourayasukimitsuyokaichibayotsukaidosodegauratateyamakamagayayokoshibahikariyachimatakatsuuratomisatokisarazukamogawaichikawanarashinoichinomiyashimofusaminamibososhirakoichiharaoamishirasatoikatahonaiainansaijoseiyoiyoozuuwajimaniihamanamikatamasakiuchikokihokutobetoonshikokuchuomatsuyamaimabarikamijimakumakogenyawatahamamatsunosabaeikedaobamasakaifukuiohionotsurugamihamawakasaminamiechizeneiheijikatsuyamatakahamaechizensoedaukihaomutaokawanishiogoribuzenonojosueumiokiotochikugosasagurisaigawamizumakishinyoshitomikurumekurateyamadakasuganakamamiyamanogatatakatahakataiizukakawaratagawakasuyaashiyainatsukimunakataminamitsuikishonaikurogifukuchikeisenhigashimiyakoshinguyukuhashiokagakiyamekogaongausuikahotohochuotoyotsumiyawakadazaifuhisayamatachiaraiyanagawanakagawahirokawachikujochikushinochikuhochikuzennamieotamaokumashowateneiiwakikoorinangoononishigoshimogoomotegomishimafukushimaasakawakagamiishishirakawaiitatefutabahiratayugawahanawakitakatakawamatakunimiyabukibandaihigashihironoyamatomiharuyamatsuriaizubangedatesomaaizuwakamatsuyanaizuaizumisatonishiaizuizumizakikitashiobarataishinkaneyamakoriyamainawashirotanagurafurudonosamegawasukagawaishikawatamakawaikedaogakitaruiginanenahashimahichisonakatsugawaibigawashirakawamizunamiminokamomitakekawauesekigaharatomikasakahogikitagatayamagatatajimianpachimotosuyaotsukakamigaharahidakanisekitokigujominogodoyorogifukasamatsutakayamawanouchihigashishirakawakasaharashimonitatsumagoichiyodakannakanrashowameiwakiryuotaoratomiokafujiokaitakuranaganoharahigashiagatsumatakasakishibukawaminakamikatashinatsukiyonokawabanumataannakaoizumimidorishintoisesakiuenoyoshiokakusatsutakayamanakanojonanmokutamamuratatebayashimaebashiotakekaitadaiwahongofuchukuietajimashobaramiharahatsukaichihigashihiroshimamiyoshikumanokurenakasakaseraseranishiasaminamifukuyamashinichionomichiosakikamijimajinsekikogentakeharaotobenanaeikedatohmaozoraobiraabirakyowaeniwataikibibaisharirebunerimohiroooketootarupippunishiokoppechitosefurubirahakodateshiranukakitahiroshimakushiroobihironanporoiwamizawaniikappukunneppufukushimanakasatsunaitoyourakuromatsunaiakabirakamisunagawashibechaurakawakamifuranonakatombetsuasahikawashimokawakayabeokoppebiratoriabashirisaromaatsumanumatahidakabifukamukawamikasahorokanaitoyotomisarufutsuhigashikawaishikarikitamiyoichiesashiiwanaitomariminamifuranoakkeshifuranotoyakoyakumootoineppushikaoishiraoinemuronayorohaboroashorobihororishirifujiutashinaihokutotakasuebetsuurausuassabukikonaishimamakinaiedatetoyabieinikiesanuryuoumuteshikagarikubetsuashibetsukimobetsuaibetsutobetsusobetsuembetsushimizuchippubetsurishirihokuryuhoronobeshintokutsubetsushibetsuhonbetsumombetsutsukigatakuriyamakoshimizushiriuchikutchanmurorannoboribetsukamishihorowassamushinshinotsukembuchiwakkanaikamoenaikiyosatotakinoueshikabesunagawafukagawanakagawatakikawakamikawahigashikagurahamatonbetsumatsumaemoseushirankoshishakotanimakanemashikeotofuketomakomaisandatambaitamiawajikasaiasagoshisoonoakoyashirotoyookaminamiawajiinagawafukusakitakasagokamigorikasugaharimayokawaashiyahimejiakashitaishiaogakisannantakinosumototakarazukanishinomiyashingugoshikinishiwakiyokatakaaioimikisayoyabukawanishiamagasakisasayamashinonsenkakogawaichikawakamikawatatsunotsukubaiwamaogawaasahisakaitokaioaraiitakobandodaigosuifuinaamikasumigaurakashimaomitamayachiyoshimodatetomobetoridehitachinakainashikisakuragawakasamayawaramoriyahitachiomiyanamegatayamagatahitachikamisuushikutakahagiibarakitonekoganakasowayukimihojosomitoryugasakishimotsumafujishirotsuchiurachikuseihitachiotashirosatotamatsukuriuchiharashikahakuinanaotsubatawajimakahokukawakitatsurugikaganominotosuzuuchinadakomatsuanamizunakanotohakusannonoichikanazawaiwateshiwafudaikawaimoriokaofunatohanamakikuzumakikitakamininohekunoheyamadayahabasumitaichinosekitanohatahiraizumirikuzentakatajobojiotsuchihironomiyakoiwaizumikarumaiichinohenodakujitonooshushizukuishifujisawamizusawakamaishikanegasakimannoutazukotohiraayagawazentsujihigashikagawauchinomikanonjisanukimarugamemitoyotakamatsutadotsunaoshimatonoshoakuneamamiizumihiokiyusuikinkoisasookouyamanakatanekagoshimakanoyaisenkawanabeminamitanemakurazakitarumizunishinoomotematsumotosatsumasendaioimatsudaayaseebinamiurazushinakaiodawaraiseharasagamiharahakoneaikawakaiseiatsugitsukuihadanoyamatoyamakitazamaoisochigasakininomiyayokosukakamakuraminamiashigarafujisawasamukawakiyokawahiratsukayugawaraokawaumajikochitsunootoyoakiinonishitosayasudahidakamiharasakawaniyodogawahigashitsunokagamigeiseisusakiotsukinaharisukumomurototosakamiochitoyotosashimizumotoyamanankokunakamurakitagawayusuharaogunichoyoukiasoutoozugyokutoamakusamifunetakamoriyamagaminamataminamiogunikikuchisumotoyamatonagasumashikiaraokumamotokamiamakusanishiharayatsushiroayabeseikasakyoideineujinakagyokameokakyotangokyotanabekyotambaminamiyamashiroyamashinatanabeyawatawazukaminaminantanmiyazuhigashiyamafukuchiyamakitamukokamojoyokizumaizuruujitawaraoyamazakinagaokakyokumiyamakawagoeinabeshimameiwaasahitaikiudonoisetsukisosakikuwanamihamamiyamasuzukatamakimisuginabarikumanokomonominamiisewataraitobakiwatakikihotadomatsusakayokkaichikameyamaureshinoishinomakishichikashukuohirataiwaosakizaohigashimatsushimashikamaiwanumashibataogawaraonagawakawasakiseminemarumoriminamisanrikukakudamuratawakuyatomiyanatoriwataritagajomisatotomekamirifushiroishimatsushimayamamotoshiogamafurukawahyugaebinotsunosaitoayakushimanobeokakitauramiyazakitakazakigokaseshiibamimatashintomikunitomikitakatakobayashikawaminamitakaharukijotakanabemiyakonojonishimeranichinankitagawakadogawamorotsukakisofukushimaminamimakisakaeobuseikedaogawamiasaokayaasahiotakiotarichinoinaomichikumakomaganechikuhokukaruizawayasuokaooshikaikusakaminamiaikitogakushimatsukawakawakamitateshinatakamorikitaaikishiojirimiyadahakubaiizunaiijimaiiyamamiyotasuzakayasakatoguraookuwanagawaminowahirayayamagataminamiminowafujimiomachisakakitakaginaganonakanosakuhokomoronagisoshinanomachiwadauedaiidaharasuwatomiachiaokianankisosakunozawaonsenagematsutakayamashimosuwamatsumotoyamanouchinakagawamochizukiazuminotatsunoobamaomuraseihiunzenosetofutsuikichijiwanagasakiisahayahasamisaikaikawatanasasebohiradokuchinotsugototogitsutsushimashimabarashinkamigotomatsuurayamazoekashibaikomakawaitenrioyodosangokoryoudaojiikarugayamatokoriyamatenkawakatsuragikurotakikawakamimiyakemitsuetakatorikamikitayamayamatotakadahegurishinjokanmakisakuraitawaramotogoseoudanarasoniandokawanishishimoichihigashiyoshinokashiharashimokitayamanosegawayoshinomintsivorytopazsakuragehirnsumomoaseinetopalmail-boxmokurenyoitamuikaojiyagosensanjoaganomyokoseiroagaomishibataniigatanagaokamurakamiuonumayuzawakariwatagamitainaitsunanminamiuonumatochioyahikojoetsuseiroukamosadoizumozakitokamachiitoigawasekikawakashiwazakitsubamemitsukekokonoesaikiusukibeppuusahimeshimakunisakihasamataketatsukumihitaoitahijikusuyufukujukamitsuebungoonobungotakadaibaraniimibizentsuyamaokayamakasaokahayashimayakagemaniwaakaiwamisakishinjotamanotakahashikibichuowakesojanagishookumenannishiawakurakurashikiasakuchisetouchikagaminosatoshotomigusukunakagusukuyaeseizenaurumaiheyaaguniogiminanjokinminamidaitokitanakagusukuyonaguniokinawaishigakikunigamiurasoekadenataramahiraraginozataketomishimojizamamitonakiitomanhigashimotobuyonabarugushikamionnanahanagohaebarukumejimakitadaitonakijinnishiharayomitanginowantokashikiishikawaikedasuitaminohizuminishisakaikananabenodaitoosakasayamayaokishiwadatadaokakaizukatondabayashichihayaakasakakumatorikadomasayamahigashiosakashijonawatehirakatataishimisakitajirihannansennankatanotoyonominatosettsuhigashiyodogawaibarakinosekitachuohigashisumiyoshifujiiderakashiwaraizumiotsutoyonakamatsubaramoriguchiizumisanoshimamototakatsukineyagawahabikinotakaishikawachinaganoyoshinogarikamiminearitaouchiimarihizenogikashimaariakekiyamafukudomikitagatakitahataomachigenkaikanzakinishiaritakyuragisagataratosutakushiroishikaratsuhamatamakouhokukawagoeyoshidasatteogoseirumaasakaurawaogawaniizaomiyayoriiotakishikihonjooganohannohanyuinasaitamaokegawaarakawayoshikawayokozehasudasayamahidakafukayachichibuiwatsukiryokamiyoshimikamiizumifujimiwarabiranzanmiyoshiminanoyashiosakadosugitomisatohigashichichibutodasokakukiyonokazoshiraokakasukabekounosukawajimatsurugashimamiyashirokitamotohatoyamamoroyamahatogayakumagayakawaguchinagatorokamisatomatsubushinamegawatokigawakamikawafujiminohigashimatsuyamakoshigayatokorozawas3isk01isk02ryuohkoseikonanaishorittotakashimamaibarahikonetorahimenishiazaikokagamokotoyasuotsukusatsunagahamamoriyamatoyosatotakatsukinotogawaomihachimanhigashiomiakagiunnanizumogotsuamayatsukakakinokimatsuehamadamasudahikawahikimiokuizumoyasugiyakumomisatotamayuohdahigashiizumookinoshimanishinoshimatsuwanoshimaneshimadafujiedayoshidashimodagotembaiwataatamikosaiyaizuitoizumishimahaibaramakinoharaomaezakikawanehonkannamisusonohigashiizufukuroinumazukawazufujiaraishizuokahamamatsushimizuizunokunimatsuzakimorimachiminamiizunishiizukikugawakakegawafujikawafujinomiyaujiietsugaoyamayaitaohiranikkoashikagakuroisokanumasakurashioyakarasuyamamotegiichikaikaminokawatochigihagamokanogisanobatonasumibunasushiobaranishikatautsunomiyaiwafunemashikoshimotsukeohtawaratakanezawaitanokomatsushimatokushimaichibaminamiaizumiwajikikainanmiyoshinarutomimamugiananmatsushigesanagochishishikuinakagawamachidachiyodakomaefussainagitaitochofufuchuomeotahigashiyamatotoshimaokutamaaogashimakodairaedogawaarakawahachiojishinagawatachikawashibuyasuginamihinodekiyosesumidaoshimanerimamitakahamuraadachinakanomizuhobunkyomegurominatokoganeihigashikurumekokubunjihigashimurayamamusashimurayamatamakitahinochuokotokatsushikakouzushimaogasawaraakishimakunitachishinjukusetagayamusashinohachijoitabashiakirunohinoharachizunanbukotouramisasawakasayonagokogehinoyazutottorinichinansakaiminatokawaharaoyabetairainamiasahinantoimizufuchutakaokakurobeyamadajohanatoyamatonaminyuzenfunahashinakaniikawanamerikawaunazukitogahimiuozufukumitsutateyamakamiichiiwadearidayuasainamitaijikatsuragiaridagawatanabemihamahidakakainankiminomisatoshingushirahamakamitondayurakozakoyagobokitayamawakayamakudoyamahashimotokushimotokozagawahirogawakinokawanachikatsuurarsuseroeoishidasagaeoguniasahinagaitendonanyoobanazawanishikawasakataohkuratozawamikawamamurogawayamagatafunagatatakahatashonaishinjokahokuiideyuzakawanishitsuruokakaminoyamayamanobeshiratakamurayamanakayamakaneyamahigashineyonezawasakegawamitouubeyuuabushimonosekitabuseoshimatoyotaiwakunihikarishunannagatohagihofukudamatsutokuyamashowadoshitsurunanbukoshukaiminami-alpsnirasakikosugeotsukioshinohokutominobuyamanashifuefukichuokofuichikawamisatoyamanakakonakamichitabayamanishikatsuranarusawafujikawahayakawafujiyoshidafujikawaguchikouenohara\u9577\u91CE\u4EAC\u90FD\u5C90\u961C\u5927\u962A\u4E09\u91CD\u7FA4\u99AC\u5343\u8449\u6ECB\u8CC0\u4F50\u8CC0\u5948\u826Fadednelgaccogogror\u79CB\u7530\u611B\u77E5\u9AD8\u77E5\u57FC\u7389\u6C96\u7E04\u6803\u6728\u718A\u672C\u5CA9\u624B\u9752\u68EE\u5C71\u68A8\u65B0\u6F5F\u5CF6\u6839\u9CE5\u53D6\u9577\u5D0E\u9999\u5DDD\u5BAE\u57CE\u77F3\u5DDD\u5927\u5206\u5BAE\u5D0E\u8328\u57CE\u5C71\u53E3\u5175\u5EAB\u5C71\u5F62\u5FB3\u5CF6\u5E83\u5CF6\u798F\u5CF6\u798F\u5CA1\u5CA1\u5C71\u5BCC\u5C71\u9759\u5CA1\u611B\u5A9B\u798F\u4E95\u6771\u4EACxn--4it168dhatenadiaryxn--vgu402ckawaiishophatenablogcocottenamaste\u5317\u6D77\u9053penneehimeiwateversestabachibashigagonnagunmapermahaccaakitaosakauh-ohblushkochiaichifukuikuroncapooitigohyogotokyokyotopunyuthickcheap0t00g00j0mie2-ddaapyawjg0amfemsubxiiboomoobutchueekpgwrgrherskrboyrdyupperunderflierchipsmydnsheavyangryhippygirlyrulez\u795E\u5948\u5DDD\u9E7F\u5150\u5CF6\u548C\u6B4C\u5C71bambinaxn--nit225kokayamasaitamaxn--k7yn95exn--1lqs03nsapporoparasitelolipopmcxn--efvn9sniigatafukuokatokushimafukushimahiroshimakagoshimafakefurokinawaxn--8pvr4ucoolblogxn--0trq7p7nnkawasakinagasakimiyazakichilloutxn--8ltr62kxn--klty5xpeeweezombiecutegirlxn--rny31hxn--uuwu58axn--ntso0iqx3axn--djrs72d6uytoyamanikitanyantakagawamimozanagoyaboyfriendxn--2m4a15egreaterchowderegoismyamagatafashionstorexn--elqq16hxn--pssu33lsendaimiyagixn--rht27zpecoriaomorisaloonwatsonvivianxn--djty4knobushipigboatnaganopinokoxn--f6qx53asadistvelvetsecretxn--5js045dchicappayamanashiibarakidigickgirlfriendxn--1lqs71dmongolianxn--c3s14mxn--qqqt11mtochigixn--5rtq34kparallelo0o0mondkobesagabonadecaoitanarafoolkilldecimainhiholomosblokilociaoundopupugifutankcrapflopnooroopsmodsholyjeezstripperpepperbittershizuokaxn--rht3dkitakyushureadymadeicurusversusmatrixxn--rht61ehungryfloppygloomycrankyhandcraftedlittlestarxn--klt787dxn--kltx9awhitesnowsunnydaytottorilovepoptheshopbuyshopxn--5rtp49cxn--d5qv7z876cwebaccelxn--kbrq7oxn--4pvxsxn--1ctwolovesickkumamotocatfoodxn--tor131oyokohamawakayamatonkotsuxn--ehqz56nxn--uist22hxn--6btw5axn--kltp7dyamaguchifrenchkisspussycatxn--4it797kxn--uisz3gbabybluexn--zbx025dnetgamersxn--7t0a264ckanagawaxn--6orx2rishikawaxn--ntsq17ghalfmoonschoolbusjellybeanxn--mkru45iusercontentlolitapunkxn--32vp30hsakurastoragehokkaidoshimanecandypopbabymilksupersaleweblikeraindropbackdropwebsozaikikirarahateblodaynightmeneacsccogoormobiinfoaeusxxorgmilcomnetedugovorgcomnetedugovbizinfotmprdorgmilcomnomedugovassnotairespresseassocoopgouvveterinairemedecinpharmaciensorgnetedugovtraorgcomedurepgovmeneperekgacscaiiocogoitoresmshsseoulbusanulsandaeguc01milvkimmvchungnamjeonnamjeonbukeliv-dnsgyeonggijejueliv-cdnincheondaejeongangwongyeongbukgwangjuchungbukgyeongnameliv-apicoeduindorgcomembnetedugovorgmilcomnetedugovjcloudorgcomnetintedugovperbnrinfocooyorgcomnetedugovethipfscanvamypepethw3sstorachakeeneticjoinmcinbrowserdwebcyonnftstoragemyfritzaemewphlxachotelltdorgcomwebsocschngonetintedugrpgovassnomgacsccoorgnetedugovbizinfo123websiteidorgmilcomasnnetedugovconfidmedorgcomplcschnetedugovaccoorgnetgovpresstmassoirseproxaccosoundcasthoptocraftvp4c66orgnetedugovitsxwxmcdirmyboxbarsyedgestacksynologylogintoopencloudnohostwebhopdiskstationi234tcp4hoocgroknoipprivmydsddnsdnsforlohmustransipdscloudfilegear-sgbrasiliafilegearframerbarsybarsyonlinecoprdorgmilcomnomedugovinforgcomnetedugovnameacprorgcomartnetedugovpresseinfoassoinstgouvorgnycedugovbarsydscloudjuorgcomnetedugovminisiteaccoororgcomnetgovorgmilcompronetintedugovbizmuseumnameinfoaerocoopaccoorgcomnetintedugovbizcooporgcomgobneteduorgmilcomnetedugovbiznameaccoorgmilneteduadvgovcoorgcomnetaltgovforgotherhiskeeneticispmanagernomassoprod5476132eastasiacentraluswesteuropewestus2eastus2pnortheurope-01newzealandnorth-01southindia-01southcentralus2-01norwaywest-01eastus2-01westus2-01australiaeast-01italynorth-01israelnorthwest-01swedencentral-01westeurope-01centraluseuap-01taiwannorthwest-01uaecentral-01northcentralusstage-01israelcentral-01mexicocentral-01canadacentral-01austriaeast-01germanywestcentral-01francecentral-01ukwest-01denmarkeast-01polandcentral-01eastus-01westus-01swedensouth-01eastus3-01westus3-01brazilsouth-01centralus-01francesouth-01australiacentral-01westindia-01uaenorth-01jioindiacentral-01canadaeast-01belgiumcentral-01spaincentral-01koreacentral-01chilecentral-01qatarcentral-01westcentralus-01eastus2euap-01norwayeast-01southafricanorth-01brazilsoutheast-01germanynorth-01switzerlandnorth-01switzerlandwest-01japanwest-01southafricawest-01japaneast-01eastasia-01indiasouthcentral-01taiwannorth-01centralindia-01uksouth-01southcentralus-01northcentralus-01eastasiastage-01indonesiacentral-01australiacentral2-01australiasoutheast-01malaysiawest-01koreasouth-01southeastasia-01southeastus5-01northeastus5-01jioindiawest-01rucdnwest1-usfra1-desandboxjls-sto1jls-sto3jls-sto2aglobalabglobalsslmapprodfreetlsmapvpslon-1lon-2ny-1fr-1sg-1ny-2paassnwebpaashostingjelasticnordeste-idcsocuserpagescwebfileblobservicebuscoreatlricnjsjelasticwebsitestoragesezagbinruhuukjptsmyspreadshopmynetnameakamaiorigin-stagingfrom-coipv64dynv6cdn77serveblogadobeaemcloudhicamsprytdnsupno-ipownipde5ovhicpfirewall-gatewaysytesmypsxbarsyusgovcloudapimyamazemyradwebakamaihdsaveincloudfastlylbfrom-lasubsc-paysquare7in-the-bandblackbaudcdnhomelinuxoninfernoctfcloudservebbsdns-dynamiccloudfrontakamai-stagingipifonyham-radio-opsenseeringclickrisingcommunity-profrom-nylocalcertgrafana-devedgesuite-stagingcloudflareanycasteating-organicatlassian-devmydattofeste-iplocaltotorprojectknx-serveredgekeycloudflareglobalcloudyclustercasacamserveftpakamaized-stagingakamaiorigindns-cloudmyeffectboomlabotdashbuyshousestwmailhetemlazure-mobilein-dslthruhereredirectmedynuddnsbouncemesupabaseluyanicloudappakamaicloudfunctionsdebiannhlfanpgafanstatic-accessin-vpnmysynologymafeloappudohomeftptrafficmanagersiteleafseidatmemsetcloudflarecloudaccesskeyword-onazure-apiis-a-chefdoes-itgets-itwebhopselfiphomeipkicks-assedgesuitewindowsserver-ontunnelmolemydissentscrapper-sitecloudflarecnuni5srcfggffiobbzabchrsndenodynuopikddnsvpndnsakadnselastxkinghostvps-hostfastlyhomeunixazureedgeshopselectdontexistmyfritzcloudjiffyalwaysdatasells-itsquaresbroke-itazurefddattolocalat-band-campmeinforumfamilydsazurestaticappsdefinimabplaceddnsaliasdynaliasnow-dnsblogdnsroutingthecloudendofinternetdsmynasakamaiedgemymediapcadobeio-staticakamaiedge-stagingakamaihd-stagingddns-ipprivatizehealthinsurancelive-onkrellianschokokeksmassivegridmysecuritycamerarackmazeserveminecraftfrom-azis-a-geekakamaizedmoonscaleoffice-on-theusgovtrafficmanageradobeioruntimeedgekey-stagingreserve-onlinechannelsdvrdnsdojousgovcloudappcdn77-sslapps-1and1podzoneazurewebsitesdynathomescaleforceyandexcloudvusercontentisa-geekcdn-edgescoaemalcesappwriteazimuthtlonarvobuiltwithrocketnoticeablestorecomwebrecnetperotherfirminfoartslgdloncogoiltdorgmilcolcomplcschgenngonetedugovbiznamefirmmobiacincoorgmilcomnomwebgobnetintedubizinfocomyspreadshopdemongovtransurl123websitehosting-clusterkhplaycistrongsnesosvalerv\xE5lerxn--vler-qoaossandeheroysandeher\xF8yb\xF8boheroyher\xF8yxn--hery-iraxn--b-5gavalerb\xF8boxn--b-5gasandesandexn--hery-iraxn--vler-qoav\xE5lerh\xE5re\xE5laahavaofsfvfhlolnlalrlhmfmtmahcostntbu\xE5strmreigersundmyspreadshopg\xE1ls\xE1eidsvolltingvollgildeskalflor\xF8vads\xF8vard\xF8vanylvenxn--bhccavuotna-k7astrandaxn--kvnangen-k0axn--sknland-fxaxn--mosjen-eyarakkestadhyllestadnannestadvevelstadvaapstenordre-landsondre-lands\xF8ndre-landtjieltexn--vrggt-xqads\xF8r-aurdalsor-aurdalheradstordmoldefordef\xF8rdeseljefedjeryggehemnexn--krehamn-dxasognegranes\xF8gnebrynetjomevallebykletokkegiskedovretj\xF8mehob\xF8lvoldasaudatolgas\xF8mnaviknad\xF8nnasomnadonnatranafrananesnaraumasmolatr\xE6nafr\xE6nalesjasm\xF8la\xF8rstaorstahitrafloraaukraloppafr\xF8yarissasnasahalsagalsaromsaraisar\xE1isafroyasn\xE5sagronghobolfjelltydal\xE5rdalardalaskimharamkraanghkekr\xE5anghkesorumbarumhurumb\xE6rums\xF8rummodums\xE1l\xE1tb\xE1l\xE1tfrognbjugnv\xE5ganvagangulenskienl\xF8tenlotenstrynvefsnxn--merker-kuaskaunsveiob\xF8mlobomloskj\xE5kvardoflorovadsosalatbalats\xE1latkl\xE6buklabuselbubarduulvikskjakkleppris\xF8rxn--nttery-byaefl\xE5eidflahofmilgolholsellomskifetvikdepvgsfhsaskerrisorhamarasnes\xE5snesr\xF8rosrorosxn--slat-5namasoynaroyvaroyluroydyroyaskoyradoyandoyrodoymeloyrad\xF8yand\xF8yr\xF8d\xF8ymel\xF8yask\xF8ylur\xF8ydyr\xF8ym\xE5s\xF8yv\xE6r\xF8yn\xE6r\xF8yhoylandeth\xF8ylandetdivtasvuodnal\xF8renskoglorenskognesoddtangenxn--tjme-hraxn--smla-hraxn--stjrdal-s1aunjargalillehammerunj\xE1rgaxn--hamary-fyadavvenjargaxn--bearalvhki-y4a123hjemmesidegjerdrumxn--brnnysund-m8acxn--tnsberg-q1axn--mlatvuopmi-s4axn--snsa-roaxn--skierv-utaxn--brum-voatysfjordkvafjordeidfjordkv\xE6fjordsongdalenmjondalenmj\xF8ndalenxn--gls-elackragerog\xE1\u014Bgaviikagangaviikas\xF8rreisasorreisas\xF8r-varangersor-varangerxn--risr-iraskiervaxn--frna-woaxn--trna-woakvinesdalleksvikleirvikr\xF8yrvikroyrviksvelvikvenneslaevje-og-hornnessandnessj\xF8enmarnardalvindafjordsandefjordenebakksnillfjordullensvangxn--trany-yuabr\xF8nn\xF8ysundnamsskoganaustevollxn--stjrdalshalsen-sqbnord-aurdalnord-frontr\xF8gstadtrogstadgrimstadflakstadgjerstadxn--sandy-yuaxn--leagaviika-52bnore-og-uvdalvegarsheixn--rlingen-mxaxn--ggaviika-8ya47hveg\xE5rsheikarlsoykvitsoymasfjordenhamaroyinderoyosteroydavvenj\xE1rgasauheradguovdageaidnuxn--vre-eiker-k8abronnoysiellakkr\xF8dsheradkrodsheradkvinnheradbr\xF8nn\xF8yxn--mtta-vrjjat-k7afxn--lrenskog-54akvits\xF8yv\xE1rgg\xE1tkarls\xF8yoster\xF8yinder\xF8yhamar\xF8ybronnoysundxn--aurskog-hland-jnbbahccavuotnab\xE1hccavuotnagiehtavuoatnastor-elvdalmidtre-gauldalxn--gildeskl-g0akarasjokevenassixn--bievt-0qaxn--yer-znalebesbynessebyxn--hbmer-xqamalselvm\xE5lselvxn--unjrga-rtam\xF8re-og-romsdalmore-og-romsdalhareidmeland\xF8rlandorlandstrand\xE5lg\xE5rdsolundalgardafjord\xE5fjorddielddanuorrikautokeinoxn--stre-toten-zcbskodjeaejriestangeliernebamblestokkefauskesn\xE5asesnaasekongsvingerlangevagberlevagxn--flor-jrahattfjelldalostre-toten\xF8stre-totenvestfoldxn--mely-ira\xE1laheadjualaheadjunordreisaxn--troms-zuaxn--lgrd-poacporsangerflatangerstavangerleikangerbremangersamnangergieldakarasjohkaxn--rdy-0nabfrostautsirasnoasatromsaxn--sr-aurdal-l8aflekkefjordj\xF8lsterjolsteraremarkhedmarkn\xE5\xE5mesjevuemienaamesjevuemiexn--vard-jrarollagmer\xE5kermerakerorskog\xF8rskogxn--bdddj-mrabd\xE1k\u014Boluoktaxn--osyro-wuaaknoluoktatrysilskjerv\xF8ymandaljondalbindalrindalmeldalsuldalorkdalsigdalalvdall\xE6rdalhurdalsirdalverdallerdallardaloppdal\xE5seralaseralhadselkrager\xF8divttasvuotnaoverhallasteinkjerxn--hnefoss-q1askedsmokorsettroms\xF8xn--dyry-iravestre-totenmuseumxn--sandnessjen-ogbrahkkeravjufylkesbiblb\xE1jddarbajddarxn--laheadju-7yarennes\xF8yxn--koluokta-7ya57hxn--hgebostad-g3aleirfjordstorfjordbalsfjordb\xE5tsfjordbatsfjordmuos\xE1tbiev\xE1tloab\xE1tk\xE1r\xE1\u0161johkan\xF8tter\xF8yxn--mjndalen-64anordkappl\xE1hppilahppialstahaugsiljanverranr\xF8ykenroykenhaldenlyngenbergenhortenh\xF8nefosshonefosstroandinbeiarnvarggatosoyroos\xF8yrotromsoidrettmuosatbievatruovatloabatvoagattynsetnessetxn--indery-fyask\xE1nitskanitraholtr\xE5holtxn--ystre-slidre-ujbandebusarpsborgbearduxn--karlsy-fyahordalandjorpelandj\xF8rpelanddeatnuringsakers\xF8r-odalsor-odalxn--slt-elabringerikeaudnedalnittedalnissedalhemsedalslattumsurnadalxn--blt-elabelverumstj\xF8rdalnaustdalhjartdalgj\xF8vikfyresdalhasviknarviklarvikgjovikmalvikgamviklenvikporsgrunnstjordalengerdaldrobakdr\xF8bakxn--msy-ula0hvestvagoyxn--vgan-qoaxn--ryken-vuaxn--lten-graxn--stfold-9xaxn--hpmir-xqaxn--lury-iram\xE1latvuopmimalatvuopmitysv\xE6rkirkenesbirkenesmoskenesb\xE1id\xE1rxn--fjord-lraxn--rdal-poabahcavuotnab\xE1hcavuotnaxn--frde-gralind\xE5sbearalvahkixn--hobl-irar\xE1hkker\xE1vjuxn--loabt-0qav\xE5g\xE5\xE1lt\xE1bod\xF8sundlundrader\xE5deetnetimeholeauregrueoddavagavegaranatanaarnasolasulaaltalekafusavangbergkvam\xE5mliamlibokntinnroangranosenoslobodor\xF8stroststat\xE5motamotivgupriv\xF8yeroyerliermossvossxn--nvuotna-hwalusterlunnermarkerh\xE1bmerhabmerhvalerfjalerxn--rholt-mratysvarbaidarfitjargaularh\xE1pmirhapmirmelhusfosnes\xF8ksnesoksnestysneshemnesevenesflesbergeidsbergtonsbergt\xF8nsberglindasxn--sndre-land-0cbnamsosxn--srum-gra\xF8ystre-slidreoystre-slidrevestre-slidretrondheimbalestrandxn--langevg-jxaaustrheimxn--skjk-soavagsoyaveroysandoykarmoyfinnoytranoyvestbytranbysykkylvenxn--hyanger-q1aspjelkavikandasuoloxn--fl-ziaxn--drbak-wuastathellexn--sr-varanger-ggbtelemarkxn--bhcavuotna-s4axn--porsgu-sta26f\u010D\xE1hcesuolocahcesuoloakrehamn\xE5krehamnsand\xF8ykarm\xF8yfinn\xF8ytran\xF8yv\xE5gs\xF8yaver\xF8ynamdalseidxn--lesund-huabadaddjaxn--vegrshei-c0axn--btsfjord-9zagildesk\xE5lporsanguxn--trgstad-r1an\xE1vuotnanavuotnahammerfestxn--sgne-graxn--brnny-wuacibestadharstadnarviikaeven\xE1\u0161\u0161ivestnesgjemnessandnesagdenesrennesoyxn--avery-yuaxn--tysvr-vrabearalv\xE1hkikongsbergspydebergrandabergxn--andy-iradavvesiidaxn--krdsherad-m8apors\xE1\u014Bgufredrikstadbjerkreimringeburennebuaurskog-holandnotteroyxn--vgsy-qoa0jxn--rmskog-byaskierv\xE1ivelandbyglandfrolandaurlandforsandxn--bjddar-ptamidsund\xE5lesundalesundfetsundfarsundovre-eiker\xF8vre-eikerakershusxn--moreke-juas\xF8rfold\xF8stfoldostfoldsorfoldh\xF8yangerhoyangerlevangerorkangertanangerxn--vestvgy-ixa6olillesandulsteinxn--rennesy-v1agranvinskjervoyxn--klbu-woalavagisxn--h-2faxn--ryrvik-byakafjordk\xE5fjordseljordfolkebiblxn--gjvik-wuajevnakerxn--kfjord-iuabudejjuxn--kranghke-b0axn--davvenjrga-y4axn--rland-uuaxn--ldingen-q1axn--mlselv-iuaxn--rady-iraxn--linds-prabrumunddalxn--ygarden-p1amo-i-ranaeidskogr\xF8mskogromskoghjelmelandxn--finny-yuaxn--sr-odal-q1axn--skjervy-v1aballangenkvanangenkv\xE6nangengratangenxn--hmmrfeasta-s4acvossevangensuohkanxn--rde-ulaxn--mli-tlaxn--ksnes-uuanordlandskanlandsk\xE5nlandsortlandfuoiskuxn--rros-graxn--hcesuolo-7ya35bxn--eveni-0qa01gagaivuotnag\xE1ivuotnaxn--seral-lradrammenmodalenmosjoenjan-mayentorskensteigengloppenxn--snes-poamatta-varjjatxn--sr-fron-q1aomasvuotnajessheimb\xE5d\xE5ddj\xE5xn--krager-gyaxn--kvfjord-nxaxn--asky-iraxn--snase-nraxn--bidr-5nacholt\xE5lenxn--vads-jraxn--jlster-byamosj\xF8enxn--rst-0nastavernxn--ostery-fyaxn--oppegrd-ixaxn--sknit-yqaxn--risa-5naoppeg\xE5rdskiptvetrendalenholtalenxn--mot-tlaxn--lhppi-xqaxn--holtlen-hxaxn--srreisa-q1akopervikxn--muost-0qaxn--bmlo-grahokksundkvalsundegersundxn--karmy-yuaullensakerxn--hylandet-54axn--kvitsy-fyaxn--bod-2nalangev\xE5gberlev\xE5gkristiansandxn--rsta-frahornindalstj\xF8rdalshalsenstjordalshalsensandnessjoenh\xE1mm\xE1rfeastaxn--lrdal-sras\xF8r-fronsor-fronnord-odalkristiansundm\xE1tta-v\xE1rjjatvestv\xE5g\xF8ynesoddennotoddenbuskerud\xF8ygardenoygardensalangenlavangenralingenr\xE6lingenlodingenl\xF8dingenlea\u014Bgaviikalaakesvuemieleangaviikauenorgexn--srfold-byaaskvollxn--rskog-uuaxn--nry-yla5gxn--vry-yla5ghammarfeastaxn--rhkkervju-01afxn--givuotna-8yakommunekrokstadelvanedre-eikerhagebostadh\xE6gebostadxn--berlevg-jxakviteseidxn--s-1faxn--l-1faxn--nmesjevuemie-tcbafuosskomo\xE5rekemoarekexn--lt-liacxn--jrpeland-54asvalbardoppegardholmestrandtvedestrandsogndalsokndalarendalsunndalfolldalxn--krjohka-hwab49jlyngdaletnedalnorddalsaltdalgausdalskedsmovaksdalgjesdalstordalxn--frya-hraaarbortedrangedalxn--smna-graaurskog-h\xF8landxn--vg-yiabtjeldsundhaugesundlindesnesxn--mre-og-romsdal-qqbxn--dnna-gradyntmpheremerseineshacknetenterprisecloudmineaccomaorim\u0101oriorgmilcriiwigennetschoolhealthkiwigovtgeekxn--mori-qsacloudnsparliamentcomedorgcompronetedugovmuseumwebsitekinservicebarsywebsitebuildereerobookheimdnsleapcelleero-stagetechcrscsslorigingohomecdbedeeeiemesecabgngilnlalplchfisiincnnoroptatitmtltruauhulumkdkukskjplvtrgrfrkrhrusesismycynzcznetinteduassoososcloudstgbetaaezaeuhkusjswzhatenadiarycdn77hoptozaptois-a-knightmyftpno-ipjpnddnssdpdnsspdnsbarsysweetpepperis-a-bruinsfanis-very-sweetservegameis-a-soxfanhomelinuxcdn77-secureservebbsmisconfusedwebredirectblogsitefreedesktopcouchpotatofriestoolforgeaccesscamis-lostreadmyblogsmall-webfedorapeopleserveftpis-a-celticsfanmywirepotagertwmailin-dslsellsyourhomeread-booksfreeddnscable-modemis-savednflfanufcfanmlbfanstuff-4-saleendoftheinternetin-vpnmy-firewallhomeftpis-localis-a-chefboldlygoingnowherewebhopselfipkicks-assroxatunkcamdvrfedoraprojectgotdnsdvrdnsdyndnspubtlspimientahomeunixdontexistfedorainfracloudwmflabsfspagesbmoattachmentsteckidsfamilydsdnsaliasdynaliasnow-dnscloudnsdoomdnsduckdnsblogdnshomednsroutingthecloudendofinternetdsmynasip-dynamicpoivronhttpbinmyfirewallis-very-evilmysecuritycamerais-a-linux-userwmcloudis-a-geektuxfamilyis-a-candidatedoesntexistis-very-badhobby-sitegame-hostaltervistais-foundis-a-patsfandnsdojohepforgepodzonedynservcollegefanis-very-goodfrom-meis-very-niceisa-geeknerdpolacmedsldingorgcomnomgobabonetedupleskaemhlxmyboxrockyprvcydeuxfleursvibekitprodomgspdnscodebergheyflowstatichostlinkyhostmymagicorgmilcomnomgobneteduorgcomeduiorgmilcomngonetedugovcloudns1337ngrokacorggogfamcomwebgobnetedugokgopgkpgovgosbizpasaugumicsopozpapuwmwsrprusiskwpspkppspkmpspokeoiawsawifoumsdnskokwpmuppuppsppiwwiwoowuzswkzoschrzpisdnwzmiuwwitdpssewsseumigugimoirmpinbwinbwiihupporzgwgriwupowwskrwioswuozstarostwokonsulattmpccopruszkowmyspreadshopostrodakartuzyopolegminamediaustkazgorajgoraolawailawalomzawloclradombytomjaworznotargilubinkoninzagantorunkutnokepnonakloczestsopotsanokturekplockslasksklepzarowlukowmedaidgdaorgmilrelcomnomatmgsmartneteduelkgovwawsossexbiztgorysejnytychypomorzeboleslawiechomesklepsdscloudunicloudzakopanelegnicarawa-mazbydgoszczswidnikkrasnikwloclawekbielawamragowograjeworealestatebeskidykaszubymalopolskaprzeworskswiebodzinlecznadfirmaszkolawarmiagdyniamiastakazimierz-dolnymalborkswidnicadlugolekaostrolekapodlasieelblagtravelsimplesitezachpomormielecszczecinnieruchomosciwalbrzychlezajsklublinbedzinpoznanwielunmielnooleckostarachowicedkontopowiatwroclawrybniksuwalkileborkslupskgdanskostrowwlkptarnobrzegtourismwegrowkrakowglogowyou2pilanysamailwrocinfoagroautobeepshoppriviqhslapypiszlodzcfolksecommerce-shopmazurypulawyskoczowrzeszowpomorskiezgierzkaliszolkuszlowiczostrowiecsosnowiecmazowszewodzislawbialowiezazgorzeleckatowicepabianicejelenia-gorawolominkarpaczsieradznowarudaczeladzkonskowolaskierniewiceswinoujscieturystykabieszczadycieszynketrzynolsztynbialystokbabia-goraprochowicewarszawastalowa-wolapolkowicegorlicegliwiceponiatowalimanowalubartowaugustowkobierzyceopocznognieznoszczytnokolobrzegshoparenapodhalebielskoklodzkostargardcoshipatwithplayitownnamecoorgnetedugovacorgcomproestnetedugovbiznameislaprofinforechtngrokmedaaaacacpaenglawjurbarbarsykeeneticavocatacctcloudnsorgcomsecplonetedugov123paginaweborgcomnetintedugovnomepublidkinbarsygovx443cloudnsorgmilcomnetedugovcooporgmilcomschnetedugovnamecomcannetlibassoaemclantmcontstoreorgcomnomrecwwwbarsyfirminfoshopartsv6stackitmyddnswebspacelima-cityacincooxorgedugovbarsybrendlyhbvpsvpsspectrumlandinghostingacppmordoviamcprecbgorgmilcomspbnetintedumsknovgovbirrasmcdirmytismircloudvladimirnalchikadygeyamarinepyatigorskmyjinobashkiriaeurodirvladikavkazna4ugroznykustanaikalmykiacldmaildagestaniransmbuildcloudcanvaliaravalrwxwixdevelopmentappwritemigrationneedleverceldatabasestackitcodereplravendbsanityonporterlovableaccoorgmilnetgovcoopmedorgcompubschnetedugovservicemecomygovorggovtvmedorgcomnetedugovinfoedgfacbmlonihkutwpsryxzbdtmacfhppmyspreadshopbrandpartiorgcomfhvpress123minsidaitcouldbeworlanbibkommunalforbundfhskiopsyskomvuxkomforbnaturbruksgymnloginlineorgcomnetedugovenscaledeuusentsurgebotdaorgmilcomnetgovnowteleporthashbangbearlyplatformlovablebarsyshopwarebasehoplixbarsyonlinemsf5gitpagewawamscofigma-govcaffeinefigmacanvasoltstscwputerbarsysupportchatgptsquareomniweopensocialcpanelplaycodenotionnovecorewpsquaredpreviewjelecyonbyensrhtfastvpspieboxconvexmedusajsjouwwebheyflowplatformshdocsflowyloginlinemadethissourcecraftclouderaorgorgcomartedugouvunivmeorgcomnetedugovsurveysstatichfheiyumanusxs4allprojectmyfastubervibehostapp-ionosdeployagentmecoorgcomschnetedugovbizcncostoreorgmilcomneteduembaixadaconsuladokiraranohoprincipesaotomeheliohobarsystorebaseshopwaresellfyaisanityabkhaziavologdamordoviapenzalenugsochinavoiexnetspbmsknovnorth-kazakhstanashgabadkareliaarmeniageorgiavladimirnalchikivanovobukharaadygeyakhakassiakalugakrasnodarjambylaktyubinsktroitskbryanskobninskkurganazerbaijanpokrovskbashkiriatselinogradvladikavkazmurmansktulatuvamangyshlaktashkentchimkentgroznykaragandatermezarkhangelskkustanaikalmykiabalashoveast-kazakhstankaracoldagestantogliattibarsyredorgcomgobedumirenaccoorgjelasticdiscoursecleverappsschacmiincogoornetonlineshopcogoorgmilcomwebnicnetintedugovbiznametestcoorgmilcomnomnetedugovorangecloudpersoindorgcomfinnatnetgovensmincomtourismintlinfox0611orgmilcomnetedugovquickconnectvpnplusnettprequalifymeaddrmyaddrntdllwadlnctvavdrk12orgmilpolbeltelcomwebgennetedutskkepgovbbsbiznameinfocoorgmilcompronetedugovbiznameinfobetter-thanworse-thansakurafromdyndnson-the-webmymailerorgmilurlcomneteduidvgovmydnsgameclubebizmeneacsccogotvorhotelmilmobiinfovodteiflgplkmsmsbcckhincndnvncoztltmkckppzpdprvcvkvlvcrkrkscxuzchernovtsyrivneyaltaodesavolynrovnolutskltdinforgcomnetedugovbizvinnicazhitomirternopilpoltavakropyvnytskyizaporizhzhiasevastopolsebastopoluzhgoroduzhhorodkharkovkharkivvinnytsiakhmelnytskyizaporizhzhecrimeaodessazhytomyrnikolaevcherkassydonetskluganskluhanskkirovogradivano-frankivskchernivtsikrymkievkyivlvivsumyzakarpattiamykolaivcherkasychernigovkhersonchernihivdnipropetrovskdnepropetrovskkhmelnitskiyneacsccogoorusorgmilcomedugovmyspreadshopadimono-ipbarsybarsyonlinelayershiftnh-servretrosnubapicampaignservicelugaffinitylotteryweeklylotteryraffleentrygluglugsmeaccoindependent-inquestnimsitecopropymntltdorgplcschnetgovnhsbarsyindependent-commissionindependent-reviewpolicepublic-inquiryindependent-panelconnhospindependent-inquiryroyal-commissionoraclegovcloudappscck12libaws-govccphxcclibpvtparochchtrcck12libcceatonk12coglibtecgendstmusann-arborwashtenawcck12glghcck12sealibforksolympiabainbridge-islkeyporthoquiamyarrow-pointcentraliaport-townsendsequimport-ludlowrentonsilverdalebremertonredmondsheltonbellevueport-orchardport-angeleskingstonchehalisaberdeengig-harborseattlepoulsboidmdndsddemenegacalamaiavawapailalflnmdcncscohnhmihiviwiriinmntnmocoutvtctmtgunjokakwvnvprarorasmskstxwynykyazisadninsnngosrvis-bymircloudservernamepointtoenscaledland-4-salefreeddnsstuff-4-saleazure-apinoipdatabricksappscloudnsgolffanheliohostazurewebsitesgvorgmilcomgubneteducoorgcomnetd0egvorgmilcomnetedugovmydnsiacostoree12orgmilcomnomwebgobbibrectecnetintedugovraremprendefirminfoartseducok12orgcomnethidnsadidacaionioapsonlahanamhanoicamauhueorgcompronetintedugovbizbacninhtayninhhoabinhnamdinhtravinhhaiphongvinhlonghaiduongquangnamquangtrithuathienhuequangninhbacgianghaugiangquangbinhsoctrangbentrethanhphohochiminhdanangkontumhatinhkhanhhoathanhhoahealthgialailaocaiyenbaibackanngheanlonganphuyenphuthocanthodaklakdongnainameinfovinhphucdongthapkiengiangtiengiangquangngailaichaulangsonlamdongdaknonghagiangangiangcaobangbinhduongninhthuanbinhthuanbaclieuthaibinhninhbinhbinhdinhtuyenquanghungyenbaria-vungtauthainguyendienbienbinhphuocschbizputerorgcomnetedugovcloud66advisormypetsdyndnsxn--8dbq2axn--4dbgdty6cxn--5dbhl8dxn--hebda8bxn--80auxn--d1atxn--c1avgxn--o1acxn--o1achxn--90azhxn--55qx5dxn--uc0atvxn--od0algxn--wcvs22dxn--gmqw5axn--mxtq1mxn--12c1fe0brxn--h3cuzk1dixn--12co0c3b4evaxn--12cfi8ixb8lxn--o3cyx2axn--m3ch0j3axn--j1adpxn--90amcxn--90a1afxn--h1ahnxn--j1ael8bxn--h1alizxn--c1avgxn--j1aefxn--80aaa0cvacxn--41acaffeineexeopentunnelbotdashtelebitorgtmaccoagricorgmilnomwebnicngonetaltedugovlawnisschoolgrondaraccoorgmilcomschnetedugovbizinfoprg1-zeropstritonstackitlimazeropsaccoorgmilgov\u044F\u0441\u043F\u0431\u043E\u0440\u0433\u043A\u043E\u043C\u043C\u0441\u043A\u0431\u0438\u0437\u043C\u0438\u0440\u0441\u0430\u043C\u0430\u0440\u0430\u043A\u0440\u044B\u043C\u0441\u043E\u0447\u0438\u0430\u043A\u043E\u0434\u043F\u0440\u043E\u0440\u0433\u043E\u0431\u0440\u0443\u043F\u0440\u05E6\u05D4\u05DC\u05DE\u05DE\u05E9\u05DC\u05D9\u05E9\u05D5\u05D1\u05D0\u05E7\u05D3\u05DE\u05D9\u05D4\u0E2D\u0E07\u0E04\u0E4C\u0E01\u0E23\u0E18\u0E38\u0E23\u0E01\u0E34\u0E08\u0E23\u0E31\u0E10\u0E1A\u0E32\u0E25\u0E28\u0E36\u0E01\u0E29\u0E32\u0E17\u0E2B\u0E32\u0E23\u0E40\u0E19\u0E47\u0E15\u6559\u80B2\u7DB2\u7D61\u7D44\u7E54\u516C\u53F8\u653F\u5E9C\u500B\u4EBA\uB2F7\uB137\uD55C\uAD6D\u6FB3\u95E8\u65B0\u95FB\u6FB3\u9580\u8054\u901A\u5BB6\u96FB\u5609\u91CC\u62DB\u8058\u901A\u8CA9\uB2F7\uCEF4\uC0BC\uC131\u30B3\u30E0\u10D2\u10D4\u0431\u0433\u0440\u0444\u0435\u044Eadcdbdgdidmdsdtdaebedeeegeiejekemenepereseveyegabacalamanauavapaqasazacfbfafgfnfpfwftfbgcgagggegkgngmgsgpgvgtgugilmlnlalclglplsltlhmimjmkmmmomambmcmdmfmgmzmpmsmtmgbbblbsbecccacnclcmcvctcscmhkhghchbhthphshlinikifigiaibicivisikninhnmncnbngnsnpnvntnjoionomobocoaofodorosotoptstttytatbtetgtithtmtltrusuvuaucueuguhulumunufjdjbjtjsjlkmkhkfkdkcktkukskpkgpmpnpkpjpgqaqmqiqsvtvcvbvmvlvrwpwtwzwbwcwawgwkwmwtrsrprgrfrercrbrarnrmrlrkrirhrwsusrssspsgsesbsaslsmsissxmxaxcxuypysylymykygybycyuztzsznzmzkzdzczbzaz\u03B5\u03BB\u03B5\u03C5\u4E16\u754C\u53F0\u7063\u8D2D\u7269\u516C\u76CA\u70B9\u770B\u81FA\u7063\u7F51\u7EDC\u66F8\u7C4D\u5728\u7EBF\u7F51\u7AD9\u624B\u673A\u673A\u6784\u5927\u62FF\u6E38\u620F\u4FE1\u606F\u53F0\u6E7E\u8C37\u6B4C\u6148\u5584\u5546\u6807\u9999\u6E2F\u4E2D\u56FD\u9910\u5385\u7F51\u5740\u4E2D\u570B\u5546\u57CE\u98DF\u54C1\u5FAE\u535A\u653F\u52A1\u79FB\u52A8\u96C6\u56E2\u516C\u53F8\u516B\u5366\u5546\u5E97\u5065\u5EB7\u7F51\u5E97\u653F\u5E9C\u65F6\u5C1A\u4F5B\u5C71\u4E2D\u4FE1\u5A31\u4E50\u5E7F\u4E1C\u4F01\u4E1Ahomedepotengineering\u0627\u0645\u0627\u0631\u0627\u062Arepublicankuokgroupversicherungchannelcitadelxn--pgbs0dhxn--b4w605ferdstatebankwebsitexn--mgb9awbf\u4E9A\u9A6C\u900A\u6DE1\u9A6C\u9521alibabaxn--ngbc5azdxn--mgbbh1axn--45br5cyltoshibabuildworldcloudtradeguideplacespacedancemoviephoneprimesmilebiblestyleappleazurestoreskypegripexn--l1accdrivelottehorsehouseleasechasereisestadahondaomegaaetnaamicaninjanokiamediadeltavodkaedekaosakapizzaslingemailgmailtirolshelltmallfinallegaltotalhotelamfamforumrehabmusicciticricohcoachwatchboschearthfaithirishmiamiarchidubaiguccipraxi\u307F\u3093\u306A\u30B9\u30C8\u30A2\u30BB\u30FC\u30EBcanonsalononionnikonepsonkoelngreensevencrownikanoradioaudioweiboglobopromogalloyahoociscorodeovideomangobingotokyovolvolottokyotophotosmartsportquesttrusthyattjetztadultcymrubaidutushuxn--kprw13dubankclickblackmerckgroupsharpcheapnowtvxn--h2brj9c\u05E7\u05D5\u05DD\u0570\u0561\u0575\u043E\u0440\u0433\u0441\u0440\u0431\u043C\u043E\u043D\u043A\u043E\u043C\u0431\u0435\u043B\u043C\u043A\u0434\u049B\u0430\u0437\u0440\u0443\u0441\u0443\u043A\u0440\u0645\u0635\u0631\u0642\u0637\u0631\u0639\u0631\u0628\u0643\u0648\u0645dadcfdmedwedredphdthdbidpidkrdmsdltdiceonewmeglemoerwecfageacbanbambaaaammakianraspacpaaxawtfbcgaegongingaigvigorgdogdhlmilrilonlaolloluoljllcalgalnflafltelsrlfrllplkimibmcamcombommomifmabbjcbscbwebcabnabtabmlbpubabcbbcnecincpncllcstcwtcpwcnyckfhbzhovhmoiskiobisbitcifyituipinvinwinxincbnbcnmanfangdnmenrenkpnmtnyunrunfununobiojioriohbogmofooboooooacoecoceongoproartistottnttbbtcateatlatvetpetbetnethktmitfitintjothotgotdotbotprueduicujnjyouinknhktdkappsapgapmapdnptopgopllpjmpzipvipripesqtrvdtvitvdevmovgovhivnrwlawsewnewbmwwownowhowdvrftrmtrsfrbarcartvscrseusawsupsubssbsadsddsldssasbmsmlsxxxboxfoxgmxtjxsextaxbuyflydiysoyjoyskypaydaygayxyzanzbizwebersenerpokerlameractortatarsolar\u0EA5\u0EB2\u0EA7\u0E04\u0E2D\u0E21\u0E44\u0E17\u0E22tourslocusnexuslexusgiftsbeatsboatspartspressglassswiss\u0915\u0949\u092E\u0928\u0947\u091Ftiresgivescodeshomesgamestunesshoescardswalesloansvegastoolsdealsautosparis\u30D5\u30A1\u30C3\u30B7\u30E7\u30F3workssucksrocksxeroxforexfedexpartylillymoneystudyrugbytoraytoday\u4E2D\u6587\u7F51xn--unup4y\u5929\u4E3B\u6559\u98DE\u5229\u6D66\u65B0\u52A0\u5761enterprises\u6211\u7231\u4F60\u5609\u91CC\u5927\u9152\u5E97christmasxn--fct429kholdingsxn--8y0a063axn--mgbx4cd0ablifestyleabogadoallstatenetbank\u0643\u0627\u062B\u0648\u0644\u064A\u0643xn--s9brj9cxn--gk3at1ebestbuycharityxn--55qx5dmicrosoftpropertybasketballhomegoodscorsicajewelrygallerygrocerysurgerycountrybrusselsverisignferreroxn--czr694bhdfcbankcommbanksoftbank\u067E\u0627\u0643\u0633\u062A\u0627\u0646\u067E\u0627\u06A9\u0633\u062A\u0627\u0646nextdirect\u0627\u0644\u0633\u0639\u0648\u062F\u064A\u0647\u0627\u0644\u0639\u0644\u064A\u0627\u0646xn--h2brj9c8cxn--80adxhksshikshaxn--mgbai9azgqp6jcuisinellabarclayscatholicxn--kpry57dcompanyxn--xhq521bblackfridayxn--mgba3a3ejtsandvikxn--d1acj3bacademydownload\u0645\u0644\u064A\u0633\u064A\u0627xn--j1amhxn--w4r85el8fhu5dnraipirangaathletaxn--fhbeixn--mgbqly7cvafrzuerichxn--c2br7g\u0B87\u0BB2\u0B99\u0BCD\u0B95\u0BC8contractorsxn--io0a7igraphicsinsurancetemasekxn--xkc2al3hye2amotorcyclesphotographydirectoryplumbingxn--vhquvclothingtrainingcleaningwilliamhilllightingxn--mgba3a4f16ashoppingcateringeducationokinawapicturesventuresproductionsxn--9et52uwalmart\u0D2D\u0D3E\u0D30\u0D24\u0D02supportrealestatecapitalonexn--nqv7fs00emaauspostfloristdentistxn--qxamgodaddybradescobargainsmitsubishikerryhotelsxn--9dbq2axn--3pxu8kimmobilienxn--fjq720axn--mgbtx2bholidaymckinseymadridbusinessbuildersxn--4gbrim\u043C\u043E\u0441\u043A\u0432\u0430\u0627\u0644\u0633\u0639\u0648\u062F\u06CC\u0629coffeedegreelacaixapartnersalsaceofficeabbvievoyageorangegeorgeonlinechromemobilekindlegoogleoraclecircleschulesecureinsurexn--mgba7c0bbn0aestatexn--mgbc0a9azcgcruisehangoutxn--vuq861bxn--42c2d9arexrothfirestoneuniversityxn--nnx388alifeinsuranceextraspace\u043E\u043D\u043B\u0430\u0439\u043Dverm\xF6gensberatersoftwarexn--fiqs8sxn--mgbab2bdxn--w4rs40ltienda\u092D\u093E\u0930\u0924\u092E\u094Dafricatoyotaotsukasakuracameracreditcardnagoyaconsultingnetworktheatermonsterprogressivepioneerxn--55qw42gracingdatingvotingvikinglivinggivingxn--bck1b9a5dre4cbrotherweatherjoburg\u0641\u0644\u0633\u0637\u064A\u0646lplfinancialxn--clchc0ea0b2g2a9gcdfutbolschoolsocialglobaldentalwoodsidechanelairtelmatteltravelrealtorwebcamstream\u0C2D\u0C3E\u0C30\u0C24\u0C4Dunicomalstomxn--nodexn--6frz82gmuseumfurniturexn--rvc1e0am3exn--mix891faccenturexn--11b4c3dismailineustardiscountquebeccomsecclinicservicesxn--y9a3aqxn--c1avgswatchchurchsearch\u0627\u0644\u0627\u0631\u062F\u0646marketingcontacthealthmonashshoujisanofitaipeiamericanexpresssuzuki\u30A2\u30DE\u30BE\u30F3\u30AF\u30E9\u30A6\u30C9\u30DD\u30A4\u30F3\u30C8bharti\u30B0\u30FC\u30B0\u30EBxn--mgberp4a5d4armemorialxn--1qqw23alondonmormoninstitutevisionbostonnortoncouponmaisonamazonvirginberlindesigndurbanolayannissananquanxihuanhitachikaufengardenreisenbayerntechnologydatsunxn--90a3aclatinocasinostudiophysioxn--ngbe9e0apharmacytattootaobaoaramcoexpertreportabbottdirectselectimamatfairwindspictettargetmarketintuittravelersinsurancecreditdupontryukyusuppliesxn--tckwebnpparibasschmidtmerckmsdyodobashirestaurantbridgestonecricketxn--fpcrj9c3dbostikbroadwayattorneylefrakemerckxn--fiq228c5hscareersfarmerswinnersflowersxn--wgbh1cguitarsxn--54b7fta0ccxn--p1acfmakeupgalluplandroverxn--kcrx77d1x4agoldpointbauhausxn--mgbayh7gpahiphopplaystationxn--mgba3a4fraxn--eckvdtc9dhyundaixn--gckr3f0fistanbulticketsmarketsflightschintaireviewsxn--3e0b707ewindowsxn--fiqz9sfinancialxn--fzys8d69uvgm\u0627\u0628\u0648\u0638\u0628\u064Adiscoverreview\u09AC\u09BE\u0982\u09B2\u09BExn--5su34j936bgsgmoscowobserverapartments\u0434\u0435\u0442\u0438\u0627\u0631\u0627\u0645\u0643\u0648\u0441\u0430\u0439\u0442eurovisionxn--i1b6b1a6a2exn--xkc2dl3a5ee0h\u062A\u0648\u0646\u0633\u0645\u0648\u0642\u0639\u0628\u0627\u0631\u062A\u0680\u0627\u0631\u062A\u0634\u0628\u0643\u0629\u0639\u0645\u0627\u0646\u0628\u064A\u062A\u0643\u0639\u0631\u0627\u0642readkredbondlandbandfundfoodprodgoldfordtubecafesafelifeggeeieeefreefagepagegugezonewinememenamegamesaleablebikenikelikecarecbreherefiresaveloveliveblueartedatesitevotecaseluxebofamodaltdaasdatiaayogasinavanashiaasiajavabbvatevavivadatazaraarpacasavisasncfprofmaifsurfgolfdvagsongbingpingwangkpmggoogblogpohlfailcooldellcalldeallidlsarlfilmteamroomfarmimdbarabclubhdfcicbchsbcgmbhrichtechfishdishcashminiernikddiaudiwikimobitaxicitikiwidesiqponskinloanakdnwienopenporncerntownimmolimoolloinfonicofidolegosaxozeroaerovivoautovotomotofastbestresthostpostnextlgbtchatseatgiftmeetdietreitmintrentgentspotscotguruitausohumenucyoubanklinkpinkdclktalksilkbookseekworkrsvpaarpjeepshopcoophelpcamppccwshowbeerstarruhrflirweirhaircarsparsjprshausplusnewstipstoysjobskidsfanspicsdocsxboxamexsexynavycitysonyarmyallybabyplaydeliverybuzzgbizlamborghiniphilips\u0DBD\u0D82\u0D9A\u0DCF\u0CAD\u0CBE\u0CB0\u0CA4fitnessexpresslanxesspfizercenterwalterlawyersoccercareerkosherbrokerlockerdealerdoctorauthorxn--mgbqly7c0a67fbcverm\xF6gensberatungjaguarxn--pssy2uxn--hxt814eflickrrepairrogersairbusxn--mgbai9a5eva00beventsyachtsxn--t60b56a\u09AD\u09BE\u09F0\u09A4\u09AD\u09BE\u09B0\u09A4\u092D\u093E\u0930\u0924\u092D\u093E\u0930\u094B\u0924viajeshermeshughesxn--j1aef\u0938\u0902\u0917\u0920\u0928villas\u0B2D\u0B3E\u0B30\u0B24claimshotels\u0AAD\u0ABE\u0AB0\u0AA4zapposphotosjuegoscondostatamotorsgratistennis\u0A2D\u0A3E\u0A30\u0A24tkmaxxtjmaxxschaeffleryandexxn--80aswgrealtysafetybeautyluxuryxn--3ds443gsupplyfamilyxn--o3cw4hhockeysydneyxn--90aenissayalipayenergycomputeragencyxn--rovu88b\u96FB\u8A0A\u76C8\u79D1xn--gecrj9cstatefarmaccountantaquarelleolayangroup\u9999\u683C\u91CC\u62C9xn--p1ai\u7EC4\u7EC7\u673A\u6784xn--1ck2e1bxn--mgbt3dhdschwarz\u0645\u0648\u0631\u064A\u062A\u0627\u0646\u064A\u0627abudhabinowruzkomatsufujitsuhospitalxn--80asehdbxn--mgbtf8flxn--j6w193gxn--yfro4i67oprudentialxn--flw351ecruisescoursesrecipesxn--e1a4cferrarixn--ses554gxn--wgbl6awatchesstaplessinglesxn--mgbcpq6gpa1axn--otu796dpropertiescreditunionxn--mgbah1a3hjkrdstockholmhisamitsu\u0627\u0644\u0633\u0639\u0648\u062F\u064A\u0629stcgroupdomainsoriginscouponsbloombergclubmedfroganslimitedxn--80aqecdr1aexposedinternationalequipmentbarclaycardxn--q7ce6axn--mgbi4ecexpprotectionassociatesconstructionxn--cck2b3bxn--45q11candroidfoundation\u05D9\u05E9\u05E8\u05D0\u05DCxn--mgbca7dzdocliniqueboutiqueengineerxn--qxa6asystemsfirmdalefashionauctionxn--nqv7finfinitirentalsreliancetradingweddingfishinghostinggentingbookingcookingxn--3hcrj9cgraingerxn--czrs0tdemocratsamsungyokohamaxn--h2breg3evexn--nyqy26alundbeckmelbournevacationssolutionsfrontierxn--vermgensberatung-pwbmanagementxn--cg4bkixn--mgb2ddeslincolnhamburgsandvikcoromantblockbusterairforcebarefootxn--4dbrk0ceinvestmentsfeedbackcommunityxn--ngbrx\u0627\u0644\u0628\u062D\u0631\u064A\u0646diamondsamsterdamhealthcareredumbrellaxn--mxtq1mxn--2scrj9cagakhanxn--mgbpl2fh\u043A\u0430\u0442\u043E\u043B\u0438\u043Acaravan\u0B9A\u0BBF\u0B99\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0BC2\u0BB0\u0BCDrichardlimortgageamericanfamilyxn--fzc2c9e2cscholarshipssaarlandxn--imr513nvlaanderensamsclubgoodyearkitchen\u0B87\u0BA8\u0BCD\u0BA4\u0BBF\u0BAF\u0BBEweatherchannelallfinanzxn--kput3i\u0627\u0644\u0633\u0639\u0648\u062F\u06CC\u06C3xn--90aisxn--efvy88h\u0627\u0644\u062C\u0632\u0627\u0626\u0631xn--mgbaam7a8hexchangejpmorganxn--tiq49xqyjfidelitysecurityxn--mk1bu44cwanggouxn--fiq64bxn--6qq986b3xlxn--mgbbh1a71exn--80ao21amarshallsxn--5tzm5gtravelerspanasoniclatrobeyoutubeaccountantsxn--rhqv96gxn--cckwcxetdanalyticsxn--ygbi2ammx\u0628\u0627\u0632\u0627\u0631\u0628\u06BE\u0627\u0631\u062A\u0633\u0648\u0631\u064A\u0629organicfresenius\u0633\u0648\u0631\u064A\u0627xn--9krt00axn--qcka1pmcxn--jlq480n2rgdeloittesciencefinancexn--jvr189mxn--30rr7yhomesensehotmailbaseballfootballleclercboehringerxn--q9jyb4cxn--mix082f\u0627\u0644\u064A\u0645\u0646\u0647\u0645\u0631\u0627\u0647politie\u0633\u0648\u062F\u0627\u0646\u0627\u064A\u0631\u0627\u0646\u0627\u06CC\u0631\u0627\u0646netflixyamaxunxn--lgbbat1ad8jcollegestoragecapetowncolognekerrypropertiesxn--mgbgu82axn--ogbpf8flxn--czru2dwhoswhociprianilasallexn--g2xx48cforsalebanamexaudiblexn--vermgensberater-ctbxn--zfr164bericssonvanguardxn--45brj9cindustriestheatremarriottxn--3bst00mcomparexn--mgberp4a5d4a87gcapitaldigital\u0627\u0644\u0645\u063A\u0631\u0628barcelonashangrilaxn--d1alfcalvinkleinwwwcitysapporokawasakinagoyasendaikobekitakyushuyokohamackjp";
    var rulesRoot = 663;
    var exceptionsRoot = 667;
    var numberOfNodes = nodeFlags.length;
    var numberOfEdges = edgeLength.length;
    var edgeOffset = new Uint32Array(numberOfEdges);
    var edgeHash = new Uint32Array(numberOfEdges);
    var wildcardEdge = new Int32Array(numberOfNodes).fill(-1);
    for (let node = 0, offset = 0; node < numberOfNodes; node += 1) {
      for (let edge = edgeStart[node]; edge < edgeStart[node + 1]; edge += 1) {
        edgeOffset[edge] = offset;
        const end = offset + edgeLength[edge];
        let hash = 5381;
        for (let i = end - 1; i >= offset; i -= 1) {
          hash = hash * 33 ^ labelText.charCodeAt(i);
        }
        edgeHash[edge] = hash >>> 0;
        if (edgeLength[edge] === 1 && labelText.charCodeAt(offset) === 42) {
          wildcardEdge[node] = edge;
        }
        offset = end;
      }
    }
    var matchNode = -1;
    var matchStart = 0;
    var matchEnd = 0;
    function labelEquals(edge, hostname, start, length) {
      if (edgeLength[edge] !== length) {
        return false;
      }
      const offset = edgeOffset[edge];
      for (let i = 0; i < length; i += 1) {
        if (labelText.charCodeAt(offset + i) !== hostname.charCodeAt(start + i)) {
          return false;
        }
      }
      return true;
    }
    function findEdge(node, hash, hostname, start, length) {
      let lo = edgeStart[node];
      let hi = edgeStart[node + 1];
      while (lo < hi) {
        const mid = lo + hi >>> 1;
        const value = edgeHash[mid];
        if (value < hash) {
          lo = mid + 1;
        } else if (value > hash) {
          hi = mid;
        } else {
          for (let e = mid; e >= lo && edgeHash[e] === hash; e -= 1) {
            if (labelEquals(e, hostname, start, length))
              return e;
          }
          for (let e = mid + 1; e < hi && edgeHash[e] === hash; e += 1) {
            if (labelEquals(e, hostname, start, length))
              return e;
          }
          return -1;
        }
      }
      return -1;
    }
    function walk(hostname, root, allowedMask) {
      let node = root;
      let end = hostname.length;
      let hash = 5381;
      matchNode = -1;
      for (let i = hostname.length - 1; i >= 0; i -= 1) {
        const code = hostname.charCodeAt(i);
        if (code === 46) {
          const start = i + 1;
          let edge2 = findEdge(node, hash >>> 0, hostname, start, end - start);
          if (edge2 === -1 && end !== start) {
            edge2 = wildcardEdge[node];
          }
          if (edge2 === -1) {
            return matchNode !== -1;
          }
          node = edgeChild[edge2];
          if ((nodeFlags[node] & allowedMask) !== 0) {
            matchNode = node;
            matchStart = start;
            matchEnd = end;
          }
          end = i;
          hash = 5381;
        } else {
          hash = hash * 33 ^ code;
        }
      }
      let edge = findEdge(node, hash >>> 0, hostname, 0, end);
      if (edge === -1 && end !== 0) {
        edge = wildcardEdge[node];
      }
      if (edge !== -1) {
        node = edgeChild[edge];
        if ((nodeFlags[node] & allowedMask) !== 0) {
          matchNode = node;
          matchStart = 0;
          matchEnd = end;
        }
      }
      return matchNode !== -1;
    }
    function suffixLookup(hostname, options, out) {
      if (fastPathLookup(hostname, options, out)) {
        return false;
      }
      const allowedMask = (options.allowPrivateDomains ? 2 : 0) | (options.allowIcannDomains ? 1 : 0);
      if (walk(hostname, exceptionsRoot, allowedMask)) {
        out.isIcann = (nodeFlags[matchNode] & 1) !== 0;
        out.isPrivate = (nodeFlags[matchNode] & 2) !== 0;
        out.publicSuffix = hostname.slice(matchEnd + 1);
        return true;
      }
      if (walk(hostname, rulesRoot, allowedMask)) {
        out.isIcann = (nodeFlags[matchNode] & 1) !== 0;
        out.isPrivate = (nodeFlags[matchNode] & 2) !== 0;
        out.publicSuffix = hostname.slice(matchStart);
        return false;
      }
      out.isIcann = false;
      out.isPrivate = false;
      const lastDot = hostname.lastIndexOf(".");
      out.publicSuffix = lastDot === -1 ? hostname : hostname.slice(lastDot + 1);
      return false;
    }
    var RESULT = getEmptyResult();
    function parse(url, options) {
      return parseImpl(url, 5, suffixLookup, options, getEmptyResult());
    }
    function getHostname(url, options) {
      resetResult(RESULT);
      return parseImpl(url, 0, suffixLookup, options, RESULT).hostname;
    }
    function getPublicSuffix(url, options) {
      resetResult(RESULT);
      return parseImpl(url, 2, suffixLookup, options, RESULT).publicSuffix;
    }
    function getDomain(url, options) {
      resetResult(RESULT);
      return parseImpl(url, 3, suffixLookup, options, RESULT).domain;
    }
    function getFullDomain(url, options) {
      resetResult(RESULT);
      const result = parseImpl(url, 3, suffixLookup, options, RESULT);
      return result.domain === null ? null : result.hostname;
    }
    function getSubdomain(url, options) {
      resetResult(RESULT);
      return parseImpl(url, 4, suffixLookup, options, RESULT).subdomain;
    }
    function getDomainWithoutSuffix(url, options) {
      resetResult(RESULT);
      return parseImpl(url, 5, suffixLookup, options, RESULT).domainWithoutSuffix;
    }
    exports.getDomain = getDomain;
    exports.getDomainWithoutSuffix = getDomainWithoutSuffix;
    exports.getFullDomain = getFullDomain;
    exports.getHostname = getHostname;
    exports.getPublicSuffix = getPublicSuffix;
    exports.getSubdomain = getSubdomain;
    exports.parse = parse;
  }
});

// packages/cli/src/index.ts
import { chmodSync, copyFileSync, existsSync as existsSync4, mkdirSync as mkdirSync3, readFileSync as readFileSync4, writeFileSync as writeFileSync3 } from "node:fs";

// node_modules/@noble/hashes/_u64.js
var fromNumH = (n) => n / 2 ** 32 | 0;
var fromNumL = (n) => n >>> 0;
function setU64FromNum(view, byteOffset, n, isLE) {
  const h = fromNumH(n);
  const l = fromNumL(n);
  view.setUint32(byteOffset, isLE ? l : h, isLE);
  view.setUint32(byteOffset + 4, isLE ? h : l, isLE);
}

// node_modules/@noble/hashes/utils.js
function isBytes(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a && a.BYTES_PER_ELEMENT === 1;
}
var atitle = (title) => title ? `"${title}" ` : "";
function anumber(n, title = "") {
  if (typeof n !== "number")
    throw new TypeError(atitle(title) + "expected number, got " + typeof n);
  if (!Number.isSafeInteger(n) || n < 0)
    throw new RangeError(atitle(title) + "expected integer >= 0, got " + n);
  return n;
}
function abytes(value, length, title = "") {
  if (isBytes(value) && (length === void 0 || value.length === length))
    return value;
  if (length !== void 0)
    anumber(length, "length");
  const bytes = isBytes(value);
  const ofLen = length !== void 0 ? ` of length ${length}` : "";
  const got = bytes ? `length=${value.length}` : `type=${typeof value}`;
  const message = atitle(title) + "expected Uint8Array" + ofLen + ", got " + got;
  if (!bytes)
    throw new TypeError(message);
  throw new RangeError(message);
}
var aobject = (value, label) => {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    throw new TypeError((label === "object" ? "" : `"${label}" `) + "expected object, got type=" + typeof value);
};
var aopts = (value, label) => {
  aobject(value, label);
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null)
    throw new TypeError(`"${label}" expected plain object`);
  if (Object.hasOwn(value, "__proto__"))
    throw new TypeError(`"${label}.__proto__" is not allowed`);
};
function aexists(instance, checkFinished = true) {
  if (instance.destroyed)
    throw new Error("hash was destroyed");
  if (checkFinished && instance.finished)
    throw new Error("digest() was already called");
}
function aoutput(out, instance) {
  abytes(out, void 0, "output");
  const min = instance.outputLen;
  if (!(out.length >= min)) {
    throw new RangeError('"output" expected length >= ' + min);
  }
}
function clean(...arrays) {
  for (let i = 0; i < arrays.length; i++) {
    arrays[i].fill(0);
  }
}
function createView(arr) {
  return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
}
function rotr(word, shift) {
  return word << 32 - shift | word >>> shift;
}
var hasHexBuiltin = /* @__PURE__ */ (() => (
  // @ts-ignore
  typeof Uint8Array.from([]).toHex === "function" && typeof Uint8Array.fromHex === "function"
))();
var hexes = /* @__PURE__ */ Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
function bytesToHex(bytes) {
  abytes(bytes);
  if (hasHexBuiltin)
    return bytes.toHex();
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    hex += hexes[bytes[i]];
  }
  return hex;
}
function asciiToBase16(ch) {
  return ch >= 48 && ch <= 57 ? ch - 48 : ch >= 65 && ch <= 70 ? ch - (65 - 10) : ch >= 97 && ch <= 102 ? ch - (97 - 10) : void 0;
}
function hexToBytes(hex) {
  if (typeof hex !== "string")
    throw new TypeError("hex string expected, got " + typeof hex);
  if (hasHexBuiltin) {
    try {
      return Uint8Array.fromHex(hex);
    } catch (error) {
      if (error instanceof SyntaxError)
        throw new RangeError(error.message);
      throw error;
    }
  }
  const hl = hex.length;
  const al = hl / 2;
  if (hl % 2)
    throw new RangeError("hex string expected, got unpadded hex of length " + hl);
  const array = new Uint8Array(al);
  for (let ai = 0, hi = 0; ai < al; ai++, hi += 2) {
    const n1 = asciiToBase16(hex.charCodeAt(hi));
    const n2 = asciiToBase16(hex.charCodeAt(hi + 1));
    if (n1 === void 0 || n2 === void 0) {
      const char = hex[hi] + hex[hi + 1];
      throw new RangeError('hex string expected, got non-hex character "' + char + '" at index ' + hi);
    }
    array[ai] = n1 * 16 + n2;
  }
  return array;
}
function utf8ToBytes(str2) {
  if (typeof str2 !== "string")
    throw new TypeError("string expected");
  const encoded = new TextEncoder().encode(str2);
  try {
    return new Uint8Array(encoded);
  } finally {
    clean(encoded);
  }
}
function concatBytes(...arrays) {
  let sum = 0;
  for (let i = 0; i < arrays.length; i++) {
    const a = arrays[i];
    abytes(a);
    sum += a.length;
  }
  const res = new Uint8Array(sum);
  for (let i = 0, pad = 0; i < arrays.length; i++) {
    const a = arrays[i];
    res.set(a, pad);
    pad += a.length;
  }
  return res;
}
function checkOpts(defaults, opts, title = "opts") {
  aopts(defaults, "defaults");
  if (opts !== void 0)
    aopts(opts, title);
  const merged = Object.assign(/* @__PURE__ */ Object.create(null), defaults, opts);
  return merged;
}
function createHasher(hashCons, info = {}) {
  if (typeof hashCons !== "function")
    throw new TypeError('"hashCons" expected function, got type=' + typeof hashCons);
  info = checkOpts({}, info, "info");
  const hashC = (msg, opts) => hashCons(opts).update(msg).digest();
  const tmp = hashCons(void 0);
  hashC.outputLen = tmp.outputLen;
  hashC.blockLen = tmp.blockLen;
  hashC.canXOF = tmp.canXOF;
  hashC.create = (opts) => hashCons(opts);
  Object.assign(hashC, info);
  return Object.freeze(hashC);
}
function randomBytes(bytesLength = 32) {
  anumber(bytesLength, "bytesLength");
  const cr = typeof globalThis === "object" ? globalThis.crypto : null;
  if (typeof cr?.getRandomValues !== "function")
    throw new Error("crypto.getRandomValues must be defined");
  if (bytesLength > 65536)
    throw new RangeError(`"bytesLength" expected <= 65536, got ${bytesLength}`);
  return cr.getRandomValues(new Uint8Array(bytesLength));
}
var oidNist = (suffix) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, suffix])
});

// node_modules/@noble/hashes/_md.js
function Chi(a, b, c) {
  return a & b ^ ~a & c;
}
function Maj(a, b, c) {
  return a & b ^ a & c ^ b & c;
}
var HashMD = class {
  blockLen;
  outputLen;
  canXOF = false;
  padOffset;
  isLE;
  // For partial updates less than block size
  buffer;
  view;
  finished = false;
  length = 0;
  pos = 0;
  destroyed = false;
  constructor(blockLen, outputLen, padOffset, isLE) {
    this.blockLen = blockLen;
    this.outputLen = outputLen;
    this.padOffset = padOffset;
    this.isLE = isLE;
    this.buffer = new Uint8Array(blockLen);
    this.view = createView(this.buffer);
  }
  update(data) {
    aexists(this);
    abytes(data);
    const { view, buffer, blockLen } = this;
    const len = data.length;
    let processed = false;
    for (let pos = 0; pos < len; ) {
      const take = Math.min(blockLen - this.pos, len - pos);
      if (take === blockLen) {
        const dataView = createView(data);
        for (; blockLen <= len - pos; pos += blockLen)
          this.process(dataView, pos);
        processed = true;
        continue;
      }
      buffer.set(pos === 0 && take === len ? data : data.subarray(pos, pos + take), this.pos);
      this.pos += take;
      pos += take;
      if (this.pos === blockLen) {
        this.process(view, 0);
        this.pos = 0;
        processed = true;
      }
    }
    this.length += data.length;
    if (processed)
      this.roundClean();
    return this;
  }
  digestInto(out) {
    aexists(this);
    aoutput(out, this);
    this.finished = true;
    const { buffer, view, blockLen, isLE } = this;
    let { pos } = this;
    buffer[pos++] = 128;
    buffer.fill(0, pos);
    if (this.padOffset > blockLen - pos) {
      this.process(view, 0);
      buffer.fill(0);
    }
    setU64FromNum(view, blockLen - 8, this.length * 8, isLE);
    this.process(view, 0);
    this.roundClean();
    const oview = out === buffer ? view : createView(out);
    const len = this.outputLen;
    const outLen = len / 4;
    const state = this.get();
    if (len % 4 || outLen > state.length)
      throw new Error("invalid outputLen");
    for (let i = 0; i < outLen; i++)
      oview.setUint32(4 * i, state[i], isLE);
  }
  digest() {
    const { buffer, outputLen } = this;
    this.digestInto(buffer);
    const res = buffer.slice(0, outputLen);
    this.destroy();
    return res;
  }
  _cloneIntoMeta(to) {
    const { buffer, length, finished, destroyed, pos } = this;
    to.destroyed = destroyed;
    to.finished = finished;
    to.length = length;
    to.pos = pos;
    if (pos)
      to.buffer.set(buffer);
    return to;
  }
  clone() {
    return this._cloneInto();
  }
};
var SHA256_IV = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]);

// node_modules/@noble/hashes/sha2.js
var SHA256_K = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
var SHA256_W = /* @__PURE__ */ new Uint32Array(64);
var SHA2_32B = class extends HashMD {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  // Numeric initializers matter: starting the fields as `undefined` changes
  // V8's field representation and makes sha256 3x slower (measured).
  A = 0;
  B = 0;
  C = 0;
  D = 0;
  E = 0;
  F = 0;
  G = 0;
  H = 0;
  constructor(outputLen, IV) {
    super(64, outputLen, 8, false);
    this.A = IV[0] | 0;
    this.B = IV[1] | 0;
    this.C = IV[2] | 0;
    this.D = IV[3] | 0;
    this.E = IV[4] | 0;
    this.F = IV[5] | 0;
    this.G = IV[6] | 0;
    this.H = IV[7] | 0;
  }
  get() {
    const { A, B, C, D: D2, E, F, G, H } = this;
    return [A, B, C, D2, E, F, G, H];
  }
  // prettier-ignore
  set(A, B, C, D2, E, F, G, H) {
    this.A = A | 0;
    this.B = B | 0;
    this.C = C | 0;
    this.D = D2 | 0;
    this.E = E | 0;
    this.F = F | 0;
    this.G = G | 0;
    this.H = H | 0;
  }
  _cloneInto(to) {
    (to ||= new this.constructor()).set(...this.get());
    return this._cloneIntoMeta(to);
  }
  process(view, offset) {
    for (let i = 0; i < 16; i++, offset += 4)
      SHA256_W[i] = view.getUint32(offset, false);
    for (let i = 16; i < 64; i++) {
      const W15 = SHA256_W[i - 15];
      const W2 = SHA256_W[i - 2];
      const s0 = rotr(W15, 7) ^ rotr(W15, 18) ^ W15 >>> 3;
      const s1 = rotr(W2, 17) ^ rotr(W2, 19) ^ W2 >>> 10;
      SHA256_W[i] = s1 + SHA256_W[i - 7] + s0 + SHA256_W[i - 16] | 0;
    }
    let { A, B, C, D: D2, E, F, G, H } = this;
    for (let i = 0; i < 64; i++) {
      const sigma1 = rotr(E, 6) ^ rotr(E, 11) ^ rotr(E, 25);
      const T1 = H + sigma1 + Chi(E, F, G) + SHA256_K[i] + SHA256_W[i] | 0;
      const sigma0 = rotr(A, 2) ^ rotr(A, 13) ^ rotr(A, 22);
      const T2 = sigma0 + Maj(A, B, C) | 0;
      H = G;
      G = F;
      F = E;
      E = D2 + T1 | 0;
      D2 = C;
      C = B;
      B = A;
      A = T1 + T2 | 0;
    }
    A = A + this.A | 0;
    B = B + this.B | 0;
    C = C + this.C | 0;
    D2 = D2 + this.D | 0;
    E = E + this.E | 0;
    F = F + this.F | 0;
    G = G + this.G | 0;
    H = H + this.H | 0;
    this.set(A, B, C, D2, E, F, G, H);
  }
  roundClean() {
    clean(SHA256_W);
  }
  destroy() {
    this.destroyed = true;
    this.set(0, 0, 0, 0, 0, 0, 0, 0);
    clean(this.buffer);
  }
};
var _SHA256 = class extends SHA2_32B {
  constructor() {
    super(32, SHA256_IV);
  }
};
var sha256 = /* @__PURE__ */ createHasher(
  () => new _SHA256(),
  /* @__PURE__ */ oidNist(1)
);

// node_modules/@noble/curves/utils.js
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
function aarray(item, title, inner = () => {
}) {
  if (!Array.isArray(item))
    throw new TypeError(`"${title}" expected array, got type=${typeof item}`);
  for (let i = 0; i < item.length; i++)
    inner(item[i], `${title}[${i}]`);
  return item;
}
var abytes2 = (value, length, title) => abytes(value, length, title);
var anumber2 = anumber;
function aobject2(value, title = "object") {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    throw new TypeError(title === "object" ? "expected valid options object" : `"${title}" expected object, got type=${typeof value}`);
  return value;
}
function afunction(value, title) {
  if (typeof value !== "function")
    throw new TypeError(`"${title}" is invalid: expected function, got ${typeof value}`);
  return value;
}
var bytesToHex2 = bytesToHex;
var concatBytes2 = (...arrays) => concatBytes(...arrays);
var hexToBytes2 = (hex) => hexToBytes(hex);
var isBytes2 = isBytes;
var randomBytes2 = (bytesLength) => randomBytes(bytesLength);
var _0n = /* @__PURE__ */ BigInt(0);
var _1n = /* @__PURE__ */ BigInt(1);
var atitle2 = (title) => title ? `"${title}" ` : "";
function abool(value, title = "") {
  if (typeof value !== "boolean")
    throw new TypeError(atitle2(title) + "expected boolean, got type=" + typeof value);
  return value;
}
function abignumber(n) {
  if (typeof n === "bigint") {
    if (!isPosBig(n))
      throw new RangeError("positive bigint expected, got " + n);
  } else
    anumber2(n);
  return n;
}
function asafenumber(value, title = "") {
  if (typeof value !== "number") {
    const prefix = title && `"${title}" `;
    throw new TypeError(prefix + "expected number, got type=" + typeof value);
  }
  if (!Number.isSafeInteger(value)) {
    const prefix = title && `"${title}" `;
    throw new RangeError(prefix + "expected safe integer, got " + value);
  }
}
function hexToNumber(hex) {
  if (typeof hex !== "string")
    throw new TypeError("hex string expected, got " + typeof hex);
  return hex === "" ? _0n : BigInt("0x" + hex);
}
function bytesToNumberBE(bytes) {
  return hexToNumber(bytesToHex(bytes));
}
function bytesToNumberLE(bytes) {
  return hexToNumber(bytesToHex(copyBytes(abytes(bytes)).reverse()));
}
function numberToBytesBE(n, len) {
  anumber(len);
  if (len === 0)
    throw new Error("zero output length is invalid");
  n = abignumber(n);
  const expectedLen = len * 2;
  const hex = n.toString(16);
  if (hex.length > expectedLen)
    throw new RangeError("number is too large");
  return hexToBytes(hex.padStart(expectedLen, "0"));
}
function numberToBytesLE(n, len) {
  return numberToBytesBE(n, len).reverse();
}
function copyBytes(bytes) {
  return Uint8Array.from(abytes2(bytes));
}
function asciiToBytes(ascii) {
  if (typeof ascii !== "string")
    throw new TypeError("ascii string expected, got " + typeof ascii);
  return Uint8Array.from(ascii, (c, i) => {
    const charCode = c.charCodeAt(0);
    if (c.length !== 1 || charCode > 127) {
      throw new RangeError(`string contains non-ASCII character "${ascii[i]}" with code ${charCode} at position ${i}`);
    }
    return charCode;
  });
}
function isPosBig(n) {
  return typeof n === "bigint" && _0n <= n;
}
function inRange(n, min, max) {
  return isPosBig(n) && isPosBig(min) && isPosBig(max) && min <= n && n < max;
}
function aInRange(title, n, min, max) {
  if (!inRange(n, min, max))
    throw new RangeError("expected valid " + title + ": " + min + " <= n < " + max + ", got " + n);
}
function bitLen(n) {
  if (n < _0n)
    throw new Error("expected non-negative bigint, got " + n);
  return n === _0n ? 0 : n.toString(2).length;
}
var bitMask = (n) => {
  asafenumber(n, "n");
  return (_1n << BigInt(n)) - _1n;
};
function validateObject(object, fields = {}, optFields = {}, title = "object") {
  aobject2(object, title);
  aobject2(fields, "fields");
  aobject2(optFields, "optFields");
  function checkField(fieldName, expectedType, isOpt) {
    const label = title === "object" ? `param "${String(fieldName)}"` : `"${title}.${String(fieldName)}"`;
    const val = object[fieldName];
    if (!Object.hasOwn(object, fieldName) && (isOpt ? val !== void 0 : expectedType !== "function")) {
      throw new TypeError(`${label} is invalid: expected own property`);
    }
    if (isOpt && val === void 0)
      return;
    const current = typeof val;
    if (current !== expectedType || val === null)
      throw new TypeError(`${label} is invalid: expected ${expectedType}, got ${current}`);
  }
  const iter = (f, isOpt) => Object.entries(f).forEach(([k, v]) => checkField(k, v, isOpt));
  iter(fields, false);
  iter(optFields, true);
}

// node_modules/@noble/curves/abstract/modular.js
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
var _0n2 = /* @__PURE__ */ BigInt(0);
var _1n2 = /* @__PURE__ */ BigInt(1);
var _2n = /* @__PURE__ */ BigInt(2);
var _3n = /* @__PURE__ */ BigInt(3);
var _4n = /* @__PURE__ */ BigInt(4);
var _5n = /* @__PURE__ */ BigInt(5);
var _7n = /* @__PURE__ */ BigInt(7);
var _8n = /* @__PURE__ */ BigInt(8);
var _9n = /* @__PURE__ */ BigInt(9);
var _15n = /* @__PURE__ */ BigInt(15);
var _16n = /* @__PURE__ */ BigInt(16);
var POW_WINDOWED_MIN = /* @__PURE__ */ BigInt("0x10000000000000000");
function mod(a, b) {
  if (b <= _0n2)
    throw new Error("mod: expected positive modulus, got " + b);
  const result = a % b;
  return result >= _0n2 ? result : b + result;
}
function pow(num4, power, modulo) {
  if (modulo <= _1n2)
    throw new Error("pow: expected modulus > 1, got " + modulo);
  if (typeof power !== "bigint")
    throw new TypeError("invalid exponent: expected bigint, got " + typeof power);
  if (power < _0n2)
    throw new Error("invalid exponent, negatives unsupported");
  if (power === _0n2)
    return _1n2;
  if (power === _1n2)
    return num4;
  let d = num4 % modulo;
  if (d < _0n2)
    d += modulo;
  if (power < POW_WINDOWED_MIN) {
    let p2 = _1n2;
    while (power > _0n2) {
      if (power & _1n2)
        p2 = p2 * d % modulo;
      d = d * d % modulo;
      power >>= _1n2;
    }
    return p2;
  }
  const digits = [];
  while (power > _0n2) {
    digits.push(Number(power & _15n));
    power >>= _4n;
  }
  const table = new Array(16);
  table[0] = _1n2;
  table[1] = d;
  for (let i = 2; i < 16; i++)
    table[i] = table[i - 1] * d % modulo;
  let p = table[digits[digits.length - 1]];
  for (let w = digits.length - 2; w >= 0; w--) {
    p = p * p % modulo;
    p = p * p % modulo;
    p = p * p % modulo;
    p = p * p % modulo;
    const digit = digits[w];
    if (digit !== 0)
      p = p * table[digit] % modulo;
  }
  return p;
}
function pow2(x, power, modulo) {
  if (modulo <= _1n2)
    throw new Error("pow2: expected modulus > 1, got " + modulo);
  if (power < _0n2)
    throw new Error("pow2: expected non-negative exponent, got " + power);
  let res = x;
  while (power-- > _0n2) {
    res *= res;
    res %= modulo;
  }
  return res;
}
function invert(number, modulo) {
  if (number === _0n2)
    throw new Error("invert: expected non-zero number");
  if (modulo <= _1n2)
    throw new Error("invert: expected modulus > 1, got " + modulo);
  let a = mod(number, modulo);
  let b = modulo;
  let x = _0n2, u = _1n2;
  while (a !== _0n2) {
    const q = b / a;
    const r = b - a * q;
    const m = x - u * q;
    b = a, a = r, x = u, u = m;
  }
  const gcd = b;
  if (gcd !== _1n2)
    throw new Error("invert: does not exist");
  return mod(x, modulo);
}
function assertIsSquare(Fp, root, n) {
  const F = Fp;
  if (!F.eql(F.sqr(root), n))
    throw new Error("Cannot find square root");
}
function aoddModulus(order, fnName) {
  if ((order & _1n2) === _0n2)
    throw new Error(fnName + ": expected odd modulus, got " + order);
}
function sqrt3mod4(Fp, n) {
  const F = Fp;
  const p1div4 = (F.ORDER + _1n2) / _4n;
  const root = F.pow(n, p1div4);
  assertIsSquare(F, root, n);
  return root;
}
function sqrt5mod8(Fp, n) {
  const F = Fp;
  const p5div8 = (F.ORDER - _5n) / _8n;
  const n2 = F.mul(n, _2n);
  const v = F.pow(n2, p5div8);
  const nv = F.mul(n, v);
  const i = F.mul(F.mul(nv, _2n), v);
  const root = F.mul(nv, F.sub(i, F.ONE));
  assertIsSquare(F, root, n);
  return root;
}
function sqrt9mod16(P) {
  const Fp_ = Field(P);
  const tn = tonelliShanks(P);
  const c1 = tn(Fp_, Fp_.neg(Fp_.ONE));
  const c2 = tn(Fp_, c1);
  const c3 = tn(Fp_, Fp_.neg(c1));
  const c4 = (P + _7n) / _16n;
  return ((Fp, n) => {
    const F = Fp;
    let tv1 = F.pow(n, c4);
    let tv2 = F.mul(tv1, c1);
    const tv3 = F.mul(tv1, c2);
    const tv4 = F.mul(tv1, c3);
    const e1 = F.eql(F.sqr(tv2), n);
    const e2 = F.eql(F.sqr(tv3), n);
    tv1 = F.cmov(tv1, tv2, e1);
    tv2 = F.cmov(tv4, tv3, e2);
    const e3 = F.eql(F.sqr(tv2), n);
    const root = F.cmov(tv1, tv2, e3);
    assertIsSquare(F, root, n);
    return root;
  });
}
function tonelliShanks(P) {
  if (P < _3n)
    throw new Error("sqrt is not defined for small field");
  aoddModulus(P, "tonelliShanks");
  let Q = P - _1n2;
  let S = 0;
  while (Q % _2n === _0n2) {
    Q /= _2n;
    S++;
  }
  let Z = _2n;
  const _Fp = Field(P);
  while (FpLegendre(_Fp, Z) === 1) {
    if (Z++ > 1e3)
      throw new Error("Cannot find square root: probably non-prime P");
  }
  if (S === 1)
    return sqrt3mod4;
  let cc = _Fp.pow(Z, Q);
  const Q1div2 = (Q + _1n2) / _2n;
  return function tonelliSlow(Fp, n) {
    const F = Fp;
    if (F.is0(n))
      return n;
    if (FpLegendre(F, n) !== 1)
      throw new Error("Cannot find square root");
    let M = S;
    let c = F.mul(F.ONE, cc);
    let t = F.pow(n, Q);
    let R = F.pow(n, Q1div2);
    while (!F.eql(t, F.ONE)) {
      if (F.is0(t))
        throw new Error("Cannot find square root: probably non-prime P");
      let i = 1;
      let t_tmp = F.sqr(t);
      while (!F.eql(t_tmp, F.ONE)) {
        i++;
        t_tmp = F.sqr(t_tmp);
        if (i === M)
          throw new Error("Cannot find square root");
      }
      const exponent = _1n2 << BigInt(M - i - 1);
      const b = F.pow(c, exponent);
      M = i;
      c = F.sqr(b);
      t = F.mul(t, c);
      R = F.mul(R, b);
    }
    return R;
  };
}
function FpSqrt(P) {
  aoddModulus(P, "Fp.sqrt");
  if (P % _4n === _3n)
    return sqrt3mod4;
  if (P % _8n === _5n)
    return sqrt5mod8;
  if (P % _16n === _9n)
    return sqrt9mod16(P);
  return tonelliShanks(P);
}
var FIELD_FIELDS = [
  "create",
  "isValid",
  "is0",
  "neg",
  "inv",
  "sqrt",
  "sqr",
  "eql",
  "add",
  "sub",
  "mul",
  "pow",
  "div",
  "addN",
  "subN",
  "mulN",
  "sqrN"
];
function validateField(field) {
  aobject2(field, "field");
  if (typeof field.ORDER !== "bigint")
    throw new TypeError('param "ORDER" is invalid: expected bigint, got ' + typeof field.ORDER);
  asafenumber(field.BYTES, "BYTES");
  asafenumber(field.BITS, "BITS");
  for (const name of FIELD_FIELDS)
    afunction(field[name], "field." + name);
  if (field.BYTES < 1 || field.BITS < 1)
    throw new Error("invalid field: expected BYTES/BITS > 0");
  if (field.ORDER <= _1n2)
    throw new Error("invalid field: expected ORDER > 1, got " + field.ORDER);
  return field;
}
function FpInvertBatch(Fp, nums, passZero = false) {
  validateField(Fp);
  aarray(nums, "nums");
  abool(passZero, "passZero");
  const F = Fp;
  const inverted = new Array(nums.length).fill(passZero ? F.ZERO : void 0);
  const multipliedAcc = nums.reduce((acc, num4, i) => {
    if (F.is0(num4))
      return acc;
    inverted[i] = acc;
    return F.mul(acc, num4);
  }, F.ONE);
  const invertedAcc = F.inv(multipliedAcc);
  nums.reduceRight((acc, num4, i) => {
    if (F.is0(num4))
      return acc;
    inverted[i] = F.mul(acc, inverted[i]);
    return F.mul(acc, num4);
  }, invertedAcc);
  return inverted;
}
function FpLegendre(Fp, n) {
  validateField(Fp);
  const F = Fp;
  aoddModulus(F.ORDER, "FpLegendre");
  const p1mod2 = (F.ORDER - _1n2) / _2n;
  const powered = F.pow(n, p1mod2);
  const yes = F.eql(powered, F.ONE);
  const zero = F.eql(powered, F.ZERO);
  const no2 = F.eql(powered, F.neg(F.ONE));
  if (!yes && !zero && !no2)
    throw new Error("invalid Legendre symbol result");
  return yes ? 1 : zero ? 0 : -1;
}
function nLength(n, nBitLength) {
  if (nBitLength !== void 0)
    anumber2(nBitLength);
  if (n <= _0n2)
    throw new Error("invalid n length: expected positive n, got " + n);
  if (nBitLength !== void 0 && nBitLength < 1)
    throw new Error("invalid n length: expected positive bit length, got " + nBitLength);
  const bits = bitLen(n);
  if (nBitLength !== void 0 && nBitLength < bits)
    throw new Error(`invalid n length: expected nBitLength (${nBitLength}) >= bitLen(n) (${bits})`);
  const _nBitLength = nBitLength !== void 0 ? nBitLength : bits;
  const nByteLength = Math.ceil(_nBitLength / 8);
  return { nBitLength: _nBitLength, nByteLength };
}
var FIELD_SQRT = /* @__PURE__ */ new WeakMap();
var _Field = class {
  ORDER;
  BITS;
  BYTES;
  isLE;
  ZERO = _0n2;
  ONE = _1n2;
  _lengths;
  _mod;
  constructor(ORDER, opts = {}) {
    if (ORDER <= _1n2)
      throw new Error("invalid field: expected ORDER > 1, got " + ORDER);
    let _nbitLength = void 0;
    this.isLE = false;
    if (opts != null && typeof opts === "object") {
      if (typeof opts.BITS === "number")
        _nbitLength = opts.BITS;
      if (typeof opts.sqrt === "function")
        Object.defineProperty(this, "sqrt", { value: opts.sqrt, enumerable: true });
      if (typeof opts.isLE === "boolean")
        this.isLE = opts.isLE;
      if (opts.allowedLengths)
        this._lengths = Object.freeze(opts.allowedLengths.slice());
      if (typeof opts.modFromBytes === "boolean")
        this._mod = opts.modFromBytes;
    }
    const { nBitLength, nByteLength } = nLength(ORDER, _nbitLength);
    if (nByteLength > 2048)
      throw new Error("invalid field: expected ORDER of <= 2048 bytes");
    this.ORDER = ORDER;
    this.BITS = nBitLength;
    this.BYTES = nByteLength;
    Object.freeze(this);
  }
  create(num4) {
    return mod(num4, this.ORDER);
  }
  isValid(num4) {
    if (typeof num4 !== "bigint")
      throw new TypeError("invalid field element: expected bigint, got " + typeof num4);
    return _0n2 <= num4 && num4 < this.ORDER;
  }
  is0(num4) {
    return num4 === _0n2;
  }
  // is valid and invertible
  isValidNot0(num4) {
    return !this.is0(num4) && this.isValid(num4);
  }
  isOdd(num4) {
    return (num4 & _1n2) === _1n2;
  }
  neg(num4) {
    return mod(-num4, this.ORDER);
  }
  eql(lhs, rhs) {
    return lhs === rhs;
  }
  sqr(num4) {
    return mod(num4 * num4, this.ORDER);
  }
  add(lhs, rhs) {
    return mod(lhs + rhs, this.ORDER);
  }
  sub(lhs, rhs) {
    return mod(lhs - rhs, this.ORDER);
  }
  mul(lhs, rhs) {
    return mod(lhs * rhs, this.ORDER);
  }
  pow(num4, power) {
    return pow(num4, power, this.ORDER);
  }
  div(lhs, rhs) {
    return mod(lhs * invert(rhs, this.ORDER), this.ORDER);
  }
  // Same as above, but doesn't normalize
  sqrN(num4) {
    return num4 * num4;
  }
  addN(lhs, rhs) {
    return lhs + rhs;
  }
  subN(lhs, rhs) {
    return lhs - rhs;
  }
  mulN(lhs, rhs) {
    return lhs * rhs;
  }
  inv(num4) {
    return invert(num4, this.ORDER);
  }
  sqrt(num4) {
    let sqrt = FIELD_SQRT.get(this);
    if (!sqrt)
      FIELD_SQRT.set(this, sqrt = FpSqrt(this.ORDER));
    return sqrt(this, num4);
  }
  toBytes(num4) {
    return this.isLE ? numberToBytesLE(num4, this.BYTES) : numberToBytesBE(num4, this.BYTES);
  }
  fromBytes(bytes, skipValidation = false) {
    abytes2(bytes);
    const { _lengths: allowedLengths, BYTES, isLE, ORDER, _mod: modFromBytes } = this;
    if (allowedLengths) {
      if (bytes.length < 1 || !allowedLengths.includes(bytes.length) || bytes.length > BYTES) {
        throw new Error("Field.fromBytes: expected " + allowedLengths + " bytes, got " + bytes.length);
      }
      const padded = new Uint8Array(BYTES);
      padded.set(bytes, isLE ? 0 : padded.length - bytes.length);
      bytes = padded;
    }
    if (bytes.length !== BYTES)
      throw new Error("Field.fromBytes: expected " + BYTES + " bytes, got " + bytes.length);
    let scalar = isLE ? bytesToNumberLE(bytes) : bytesToNumberBE(bytes);
    if (modFromBytes)
      scalar = mod(scalar, ORDER);
    if (!skipValidation) {
      if (!this.isValid(scalar))
        throw new Error("invalid field element: outside of range 0..ORDER");
    }
    return scalar;
  }
  // TODO: we don't need it here, move out to separate fn
  invertBatch(lst) {
    return FpInvertBatch(this, lst, true);
  }
  // We can't move this out because Fp6, Fp12 implement it
  // and it's unclear what to return in there.
  cmov(a, b, condition) {
    abool(condition, "condition");
    return condition ? b : a;
  }
};
function Field(ORDER, opts = {}) {
  Object.freeze(_Field.prototype);
  return new _Field(ORDER, opts);
}
function getFieldBytesLength(fieldOrder) {
  if (typeof fieldOrder !== "bigint")
    throw new Error("field order must be bigint");
  if (fieldOrder <= _1n2)
    throw new Error("field order must be greater than 1");
  const bitLength = bitLen(fieldOrder - _1n2);
  return Math.ceil(bitLength / 8);
}
function getMinHashLength(fieldOrder) {
  const length = getFieldBytesLength(fieldOrder);
  return length + Math.ceil(length / 2);
}
function mapHashToField(key, fieldOrder, isLE = false) {
  abytes2(key);
  const len = key.length;
  const fieldLen = getFieldBytesLength(fieldOrder);
  const minLen = Math.max(getMinHashLength(fieldOrder), 16);
  if (len < minLen || len > 1024)
    throw new Error("expected " + minLen + "-1024 bytes of input, got " + len);
  const num4 = isLE ? bytesToNumberLE(key) : bytesToNumberBE(key);
  const reduced = mod(num4, fieldOrder - _1n2) + _1n2;
  return isLE ? numberToBytesLE(reduced, fieldLen) : numberToBytesBE(reduced, fieldLen);
}

// node_modules/@noble/curves/abstract/curve.js
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
var _0n3 = /* @__PURE__ */ BigInt(0);
var _1n3 = /* @__PURE__ */ BigInt(1);
var _4n2 = /* @__PURE__ */ BigInt(4);
var BLIND_BYTES = 16;
var BLIND_BITS = 128;
var FW_WINDOW = 5;
var TABLE_BYTES_MAX = /* @__PURE__ */ (() => 2 ** 31)();
function validatePointCons(Point) {
  const pc = Point;
  if (typeof pc !== "function")
    throw new TypeError('"Point" expected constructor, got type=' + typeof Point);
  afunction(pc.fromAffine, "Point.fromAffine");
  afunction(pc.fromBytes, "Point.fromBytes");
  afunction(pc.fromHex, "Point.fromHex");
  aobject2(pc.BASE, "Point.BASE");
  aobject2(pc.ZERO, "Point.ZERO");
  validateField(pc.Fp);
  validateField(pc.Fn);
}
function normalizeZ(c, points) {
  validatePointCons(c);
  validateMSMPoints(points, c);
  const invertedZs = FpInvertBatch(c.Fp, points.map((p) => p.Z));
  return points.map((p, i) => c.fromAffine(p.toAffine(invertedZs[i])));
}
function validateW(W, bits, min = 1) {
  if (!Number.isSafeInteger(W) || W < min || W > bits)
    throw new Error("invalid window size, expected [" + min + ".." + bits + "], got W=" + W);
}
function validateTableBytes(numPoints, fpBytes) {
  const bytes = numPoints * (4 * fpBytes + 128);
  if (bytes > TABLE_BYTES_MAX)
    throw new Error("invalid window size: table would need ~" + Math.ceil(bytes / 2 ** 20) + " MiB, max " + TABLE_BYTES_MAX / 2 ** 20 + " MiB");
}
function probeRandomBytes(randomBytes3, length) {
  if (randomBytes3 === void 0)
    return void 0;
  afunction(randomBytes3, "randomBytes");
  try {
    const probe = randomBytes3(length);
    if (!isBytes2(probe) || probe.length !== length)
      return void 0;
  } catch {
    return void 0;
  }
  return randomBytes3;
}
function validateMSMPoints(points, c) {
  aarray(points, "points");
  points.forEach((p, i) => {
    if (!(p instanceof c))
      throw new Error("invalid point at index " + i);
  });
}
function validateMSMScalars(scalars, field, maxScalar) {
  if (!Array.isArray(scalars))
    throw new Error("array of scalars expected");
  scalars.forEach((s, i) => {
    const ok = maxScalar === void 0 ? field.isValid(s) : isPosBig(s) && s < maxScalar;
    if (!ok)
      throw new Error("invalid scalar at index " + i);
  });
}
var pointWindowSizes = /* @__PURE__ */ new WeakMap();
function getWindowSize(P) {
  return pointWindowSizes.get(P) || 1;
}
function oddMultiples(p, size) {
  const dbl = p.double();
  const t = [p];
  for (let j = 1; j < size; j++)
    t.push(t[j - 1].add(dbl));
  return t;
}
function wnafDigits(n, W) {
  const size = 2 ** W;
  const half = size / 2;
  const mask = BigInt(size - 1);
  const d = [];
  while (n > _0n3) {
    let w = 0;
    if (n & _1n3) {
      w = Number(n & mask);
      if (w >= half)
        w -= size;
      n -= BigInt(w);
    }
    d.push(w);
    n >>= _1n3;
  }
  return d;
}
function signedWindowDigits(n, W, windows) {
  const size = 2 ** W;
  const half = size / 2;
  const mask = BigInt(size - 1);
  const shiftBy = BigInt(W);
  const d = [];
  for (let w = 0; w < windows; w++) {
    let v = Number(n & mask);
    n >>= shiftBy;
    if (v > half) {
      v -= size;
      n += _1n3;
    }
    d.push(v);
  }
  if (n !== _0n3)
    throw new Error("invalid wnaf");
  return d;
}
function wnafWalk(zero, tables, digits) {
  let max = 0;
  for (const d of digits)
    max = Math.max(max, d.length);
  let acc = zero;
  for (let bit = max - 1; bit >= 0; bit--) {
    if (bit !== max - 1)
      acc = acc.double();
    for (let i = 0; i < digits.length; i++) {
      const w = digits[i][bit];
      if (w) {
        const item = tables[i][Math.abs(w) - 1 >> 1];
        acc = acc.add(w < 0 ? item.negate() : item);
      }
    }
  }
  return acc;
}
var ScalarMultiplier = class {
  Point;
  BASE;
  ZERO;
  randomBytes;
  wnafPrecomputes = /* @__PURE__ */ new WeakMap();
  baseCanBeBlinded;
  bits;
  // Parametrized with a given Point class (not individual point)
  constructor(Point, randomBytes3) {
    validatePointCons(Point);
    this.randomBytes = probeRandomBytes(randomBytes3, BLIND_BYTES);
    this.Point = Point;
    this.BASE = Point.BASE;
    this.ZERO = Point.ZERO;
    this.bits = Point.Fn.BITS;
  }
  /**
   * Creates a signed fixed-window wNAF precomputation table: for every window w, the
   * multiples `[1..2^(W−1)]⋅2^(w⋅W)⋅P`, flattened. All doublings are baked into the table,
   * so cached multiplication is additions-only. `windows = ceil(bits/W) + 1`: the extra
   * window absorbs the final carry of signed-digit recoding.
   * For a 256-bit curve and W=6, the table is 44⋅32 = 1408 points.
   * @param point - Point instance
   * @param W - window size
   * @param bits - scalar bitlength the table must cover
   */
  buildWnafTable(point, W, bits) {
    const windows = Math.ceil(bits / W) + 1;
    const half = 2 ** (W - 1);
    const comp = [];
    let base = point;
    for (let w = 0; w < windows; w++) {
      let acc = base;
      for (let i = 0; i < half; i++) {
        comp.push(acc);
        acc = acc.add(base);
      }
      base = comp[comp.length - 1].double();
    }
    return { W, bits, windows, comp };
  }
  /**
   * Implements ec multiplication using precomputed signed fixed-window wNAF tables.
   * Constant-time: fixed window count with one table addition per window — zero digits feed
   * the fake accumulator — and no doublings; the lookup scans the whole window slice.
   * Scalar bounds are validated by the public entry points ({@link ScalarMultiplier.mulCT},
   * {@link ScalarMultiplier.mulCTBlinded}, {@link ScalarMultiplier.mulUnsafe});
   * signedWindowDigits throws if `n` exceeds the table.
   * @returns real and fake (for const-time) points
   */
  wnafCachedCT(precomputes, n) {
    const { W, windows, comp } = precomputes;
    const half = 2 ** (W - 1);
    const digits = signedWindowDigits(n, W, windows);
    let p = this.ZERO;
    let f = this.BASE;
    for (let w = 0; w < windows; w++) {
      const digit = digits[w];
      const start = w * half;
      const idx = Math.abs(digit) - 1;
      let sel = comp[start];
      for (let i = 1; i < half; i++)
        sel = i === idx ? comp[start + i] : sel;
      const neg = sel.negate();
      if (digit === 0)
        f = f.add(comp[start]);
      else
        p = p.add(digit < 0 ? neg : sel);
    }
    return { p, f };
  }
  // Cache key is point identity plus (W, bits); at most two entries exist per point (public-width
  // `Fn.BITS` and blinded `Fn.BITS + BLIND_BITS`). Callers must not reuse the same point with
  // incompatible `transform(...)` layouts and expect a separate cache entry.
  getWnafPrecomputes(W, point, bits, transform) {
    let entries = this.wnafPrecomputes.get(point);
    let comp = entries?.find((entry) => entry.W === W && entry.bits === bits);
    if (!comp) {
      comp = this.buildWnafTable(point, W, bits);
      if (typeof transform === "function")
        comp = { ...comp, comp: transform(comp.comp) };
      if (!entries) {
        entries = [];
        this.wnafPrecomputes.set(point, entries);
      }
      entries.push(comp);
    }
    return comp;
  }
  assertPoint(point) {
    if (!(point instanceof this.Point))
      throw new TypeError('"point" expected Point instance, got type=' + typeof point);
  }
  // Shared prologue of the constant-time entry points. Rejects scalar 0: in key/signature-style
  // callers a zero scalar means broken upstream plumbing, and concrete Points already reject it.
  // Uses inRange instead of Fn.isValidNot0: validateField() only certifies the arithmetic subset.
  validateMulInput(point, scalar) {
    this.assertPoint(point);
    if (!inRange(scalar, _1n3, this.Point.Fn.ORDER))
      throw new Error("invalid scalar");
  }
  // Constant-time dispatch shared by mulCT / mulCTBlinded. Un-precomputed points (W===1, e.g.
  // ECDH peer keys) skip building a throwaway cached table in favor of a small fixed-window
  // multiply. `n` must be < 2^bits.
  runCT(point, n, bits, transform) {
    const W = getWindowSize(point);
    if (W === 1)
      return this.fixedWindowCT(point, n, bits);
    return this.wnafCachedCT(this.getWnafPrecomputes(W, point, bits, transform), n);
  }
  mulCT(point, scalar, transform) {
    this.validateMulInput(point, scalar);
    return this.runCT(point, scalar, this.bits, transform);
  }
  mulCTBlinded(point, scalar, transform) {
    this.validateMulInput(point, scalar);
    if (this.randomBytes === void 0)
      throw new Error("randomBytes is required for scalar blinding");
    const bits = this.Point.Fn.BITS + BLIND_BITS;
    const blind = this.randomBytes(BLIND_BYTES);
    if (!isBytes2(blind) || blind.length !== BLIND_BYTES)
      throw new Error("randomBytes returned invalid byte array");
    blind[0] = blind[0] & 63 | 128;
    const n = scalar + bytesToNumberBE(blind) * this.Point.Fn.ORDER;
    return this.runCT(point, n, bits, transform);
  }
  /**
   * Constant-time multiplication `n*point` for an un-precomputed point, via a small fixed window.
   * A cached wNAF table only pays off when reused; a flat 2^FW_WINDOW table (`size-1` adds) is
   * far cheaper to build for a single use. The point-operation sequence is independent of `n`:
   * build the table, then per window exactly FW_WINDOW doublings, a data-oblivious scan over
   * every table entry, and one addition (adds the identity when the window digit is 0 — never
   * skipped).
   *
   * `n` must be `< 2^bits`. Assumes complete addition (adding the identity costs the same as any
   * add), which holds for the Weierstrass/Edwards point types used here. The table is left in
   * projective form (no normalizeZ): normalizing this small a table costs more than the
   * mixed-add savings it would buy for a single multiply.
   * @returns real point `p`; `f` duplicates it only to match {@link wnafCachedCT}'s return shape
   * (this path needs no fake accumulator — its op-count is already scalar-independent).
   */
  fixedWindowCT(point, n, bits) {
    const W = FW_WINDOW;
    const size = 1 << W;
    const mask = bitMask(W);
    const table = new Array(size);
    table[0] = this.ZERO;
    for (let i = 1; i < size; i++)
      table[i] = table[i - 1].add(point);
    const windows = Math.ceil(bits / W);
    let acc = this.ZERO;
    for (let window2 = windows - 1; window2 >= 0; window2--) {
      if (window2 !== windows - 1)
        for (let d = 0; d < W; d++)
          acc = acc.double();
      const digit = Number(n >> BigInt(window2 * W) & mask);
      let sel = table[0];
      for (let i = 1; i < size; i++)
        sel = i === digit ? table[i] : sel;
      acc = acc.add(sel);
    }
    return { p: acc, f: acc };
  }
  shouldBlind(point, cofactor) {
    if (this.randomBytes === void 0)
      return false;
    if (cofactor === _1n3)
      return true;
    if (point !== this.BASE)
      return false;
    if (this.baseCanBeBlinded === void 0)
      this.baseCanBeBlinded = this.mulUnsafe(this.BASE, this.Point.Fn.ORDER).is0();
    return this.baseCanBeBlinded;
  }
  mulSecret(point, scalar, cofactor, transform) {
    return this.shouldBlind(point, cofactor) ? this.mulCTBlinded(point, scalar, transform) : this.mulCT(point, scalar, transform);
  }
  mulUnsafe(point, scalar, transform) {
    this.assertPoint(point);
    if (!isPosBig(scalar))
      throw new Error("invalid scalar");
    const W = getWindowSize(point);
    if (W === 1 || scalar >= this.Point.Fn.ORDER)
      return mulAddUnsafe(this.Point, [point], [scalar], true);
    const precomputes = this.getWnafPrecomputes(W, point, this.bits, transform);
    return this.wnafCachedCT(precomputes, scalar).p;
  }
  // Remembers the window size used for precomputed wNAF multiplication of the given point
  // and drops any previously built tables. Usually only the base point is precomputed.
  // W=1 resets the point to the un-precomputed (table-less) paths.
  // W is additionally capped so tables stay under ~2 GiB ({@link TABLE_BYTES_MAX}).
  setWindowSize(point, W) {
    this.assertPoint(point);
    validateW(W, this.bits);
    const windows = Math.ceil((this.bits + BLIND_BITS) / W) + 1;
    validateTableBytes(windows * 2 ** (W - 1), this.Point.Fp.BYTES);
    pointWindowSizes.set(point, W);
    this.wnafPrecomputes.delete(point);
  }
  // True when a window size is set: tables themselves are built lazily on first multiply.
  hasWindowSize(point) {
    return getWindowSize(point) !== 1;
  }
};
function mulAddUnsafe(c, points, scalars, allowOversized = false) {
  validatePointCons(c);
  validateMSMPoints(points, c);
  abool(allowOversized, "allowOversized");
  validateMSMScalars(scalars, c.Fn, allowOversized ? c.Fn.ORDER ** _4n2 : void 0);
  if (points.length !== scalars.length)
    throw new Error("arrays of points and scalars must have equal length");
  const tables = points.map((p) => oddMultiples(p, 4));
  const digits = scalars.map((n) => wnafDigits(n, 4));
  return wnafWalk(c.ZERO, tables, digits);
}
function createField(order, field, isLE) {
  if (field) {
    if (field.ORDER !== order)
      throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
    validateField(field);
    return field;
  } else {
    return Field(order, { isLE });
  }
}
function createCurveFields(type, CURVE, curveOpts = {}, FpFnLE) {
  if (type !== "weierstrass" && type !== "edwards")
    throw new Error('expected curve type "weierstrass" or "edwards"');
  if (FpFnLE === void 0)
    FpFnLE = type === "edwards";
  if (!CURVE || typeof CURVE !== "object")
    throw new Error(`expected valid ${type} CURVE object`);
  validateObject(curveOpts);
  for (const p of ["p", "n", "h"]) {
    const val = CURVE[p];
    if (!(isPosBig(val) && val !== _0n3))
      throw new Error(`CURVE.${p} must be positive bigint`);
  }
  const Fp = createField(CURVE.p, curveOpts.Fp, FpFnLE);
  const Fn = createField(CURVE.n, curveOpts.Fn, FpFnLE);
  const _b = type === "weierstrass" ? "b" : "d";
  const params = ["Gx", "Gy", "a", _b];
  for (const p of params) {
    if (!Fp.isValid(CURVE[p]))
      throw new Error(`CURVE.${p} must be valid field element of CURVE.Fp`);
  }
  CURVE = Object.freeze(Object.assign({}, CURVE));
  return { CURVE, Fp, Fn };
}
function createKeygen(randomSecretKey, getPublicKey2) {
  return function keygen2(seed) {
    const secretKey = randomSecretKey(seed);
    return { secretKey, publicKey: getPublicKey2(secretKey) };
  };
}

// node_modules/@noble/curves/abstract/weierstrass.js
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
var divNearest = (num4, den) => (num4 + (num4 >= 0 ? den : -den) / _2n2) / den;
function _splitEndoScalar(k, basis, n) {
  aInRange("scalar", k, _0n4, n);
  const [[a1, b1], [a2, b2]] = basis;
  const c1 = divNearest(b2 * k, n);
  const c2 = divNearest(-b1 * k, n);
  let k1 = k - c1 * a1 - c2 * a2;
  let k2 = -c1 * b1 - c2 * b2;
  const k1neg = k1 < _0n4;
  const k2neg = k2 < _0n4;
  if (k1neg)
    k1 = -k1;
  if (k2neg)
    k2 = -k2;
  const MAX_NUM = bitMask(Math.ceil(bitLen(n) / 2)) + _1n4;
  if (k1 < _0n4 || k1 >= MAX_NUM || k2 < _0n4 || k2 >= MAX_NUM) {
    throw new Error("splitScalar (endomorphism): failed for k");
  }
  return { k1neg, k1, k2neg, k2 };
}
var _0n4 = /* @__PURE__ */ BigInt(0);
var _1n4 = /* @__PURE__ */ BigInt(1);
var _2n2 = /* @__PURE__ */ BigInt(2);
var _3n2 = /* @__PURE__ */ BigInt(3);
var _4n3 = /* @__PURE__ */ BigInt(4);
function weierstrass(params, extraOpts = {}) {
  const validated = createCurveFields("weierstrass", params, extraOpts);
  const Fp = validated.Fp;
  const Fn = validated.Fn;
  let CURVE = validated.CURVE;
  const { h: cofactor, n: CURVE_ORDER } = CURVE;
  validateObject(extraOpts, {}, {
    allowInfinityPoint: "boolean",
    clearCofactor: "function",
    isTorsionFree: "function",
    fromBytes: "function",
    toBytes: "function",
    endo: "object",
    randomBytes: "function"
  });
  const { endo: endoOpts, allowInfinityPoint, clearCofactor, isTorsionFree, fromBytes, toBytes } = extraOpts;
  const randomBytes3 = extraOpts.randomBytes === void 0 ? randomBytes2 : extraOpts.randomBytes;
  if (endoOpts) {
    if (!Fp.is0(CURVE.a) || typeof endoOpts.beta !== "bigint" || !Array.isArray(endoOpts.basises)) {
      throw new Error('invalid endo: expected "beta": bigint and "basises": array');
    }
  }
  const endo = endoOpts ? {
    beta: endoOpts.beta,
    basises: endoOpts.basises.map((basis) => [...basis])
  } : void 0;
  const lengths = getWLengths(Fp, Fn);
  function assertCompressionIsSupported() {
    if (!Fp.isOdd)
      throw new Error("compression is not supported: Field does not have .isOdd()");
  }
  function pointToBytes2(_c, point, isCompressed) {
    if (point.is0()) {
      if (!allowInfinityPoint)
        throw new Error("bad point: ZERO");
      return Uint8Array.of(0);
    }
    const { x, y } = point.toAffine();
    const bx = Fp.toBytes(x);
    abool(isCompressed, "isCompressed");
    if (isCompressed) {
      assertCompressionIsSupported();
      const hasEvenY = !Fp.isOdd(y);
      return concatBytes2(pprefix(hasEvenY), bx);
    } else {
      return concatBytes2(Uint8Array.of(4), bx, Fp.toBytes(y));
    }
  }
  function pointFromBytes(bytes) {
    abytes2(bytes, void 0, "Point");
    const { publicKey: comp, publicKeyUncompressed: uncomp } = lengths;
    const length = bytes.length;
    const head = bytes[0];
    const tail = bytes.subarray(1);
    if (allowInfinityPoint && length === 1 && head === 0)
      return { x: Fp.ZERO, y: Fp.ZERO };
    if (length === comp && (head === 2 || head === 3)) {
      const x = Fp.fromBytes(tail);
      if (!Fp.isValid(x))
        throw new Error("bad point: is not on curve, wrong x");
      const y2 = weierstrassEquation(x);
      let y;
      try {
        y = Fp.sqrt(y2);
      } catch (sqrtError) {
        const err = sqrtError instanceof Error ? ": " + sqrtError.message : "";
        throw new Error("bad point: is not on curve, sqrt error" + err);
      }
      assertCompressionIsSupported();
      const evenY = Fp.isOdd(y);
      const evenH = (head & 1) === 1;
      if (evenH !== evenY)
        y = Fp.neg(y);
      return { x, y };
    } else if (length === uncomp && head === 4) {
      const L = Fp.BYTES;
      const x = Fp.fromBytes(tail.subarray(0, L));
      const y = Fp.fromBytes(tail.subarray(L, L * 2));
      if (!isValidXY(x, y))
        throw new Error("bad point: is not on curve");
      return { x, y };
    } else {
      throw new Error(`bad point: got length ${length}, expected compressed=${comp} or uncompressed=${uncomp}`);
    }
  }
  const encodePoint = toBytes === void 0 ? pointToBytes2 : toBytes;
  const decodePoint = fromBytes === void 0 ? pointFromBytes : fromBytes;
  const b3 = Fp.mul(CURVE.b, _3n2);
  const mulA = Fp.is0(CURVE.a) ? (_) => Fp.ZERO : (x) => Fp.mul(CURVE.a, x);
  function weierstrassEquation(x) {
    const x2 = Fp.sqr(x);
    const x3 = Fp.mul(x2, x);
    return Fp.add(Fp.add(x3, Fp.mul(x, CURVE.a)), CURVE.b);
  }
  function isValidXY(x, y) {
    const left = Fp.sqr(y);
    const right = weierstrassEquation(x);
    return Fp.eql(left, right);
  }
  if (!isValidXY(CURVE.Gx, CURVE.Gy))
    throw new Error("bad curve params: generator point");
  const _4a3 = Fp.mul(Fp.pow(CURVE.a, _3n2), _4n3);
  const _27b2 = Fp.mul(Fp.sqr(CURVE.b), BigInt(27));
  if (Fp.is0(Fp.add(_4a3, _27b2)))
    throw new Error("bad curve params: a or b");
  function acoord(title, n, banZero = false) {
    if (!Fp.isValid(n) || banZero && Fp.is0(n))
      throw new Error(`bad point coordinate ${title}`);
    return typeof n === "object" && n !== null ? Fp.create(n) : n;
  }
  function aprjpoint(other) {
    if (!(other instanceof Point))
      throw new Error("Weierstrass Point expected");
  }
  function splitEndoScalarN(k) {
    if (!endo || !endo.basises)
      throw new Error("no endo");
    return _splitEndoScalar(k, endo.basises, Fn.ORDER);
  }
  function pushWnafPair(points, scalars, p, k) {
    if (!Fn.isValid(k))
      throw new RangeError("invalid scalar: out of range");
    if (endo) {
      const { k1neg, k1, k2neg, k2 } = splitEndoScalarN(k);
      const psi = new Point(Fp.mul(p.X, endo.beta), p.Y, p.Z);
      points.push(k1neg ? p.negate() : p, k2neg ? psi.negate() : psi);
      scalars.push(k1, k2);
    } else {
      points.push(p);
      scalars.push(k);
    }
  }
  const validityCache = /* @__PURE__ */ new WeakSet();
  class Point {
    static BASE = new Point(CURVE.Gx, CURVE.Gy, Fp.ONE);
    static ZERO = new Point(Fp.ZERO, Fp.ONE, Fp.ZERO);
    static Fp = Fp;
    static Fn = Fn;
    X;
    Y;
    Z;
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    constructor(X, Y, Z) {
      this.X = acoord("x", X);
      this.Y = acoord("y", Y, true);
      this.Z = acoord("z", Z);
      Object.freeze(this);
    }
    static CURVE() {
      return CURVE;
    }
    /** Does NOT validate if the point is valid. Use `.assertValidity()`. */
    static fromAffine(p) {
      const { x, y } = p || {};
      if (!p || !Fp.isValid(x) || !Fp.isValid(y))
        throw new Error("invalid affine point");
      if (p instanceof Point)
        throw new Error("projective point not allowed");
      if (Fp.is0(x) && Fp.is0(y))
        return Point.ZERO;
      return new Point(x, y, Fp.ONE);
    }
    static fromBytes(bytes) {
      const P = Point.fromAffine(decodePoint(abytes2(bytes, void 0, "point")));
      P.assertValidity();
      return P;
    }
    static fromHex(hex) {
      return Point.fromBytes(hexToBytes2(hex));
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    /**
     * @param isLazy - true will defer table computation until the first multiplication
     */
    precompute(windowSize = 6, isLazy = true) {
      wnaf.setWindowSize(this, windowSize);
      if (!isLazy)
        this.multiply(_3n2);
      return this;
    }
    // TODO: return `this`
    /** A point on curve is valid if it conforms to equation. */
    assertValidity() {
      const p = this;
      if (p.is0()) {
        if (allowInfinityPoint && Fp.is0(p.X) && Fp.eql(p.Y, Fp.ONE) && Fp.is0(p.Z))
          return;
        throw new Error("bad point: ZERO");
      }
      if (validityCache.has(p))
        return;
      const { x, y } = p.toAffine();
      if (!Fp.isValid(x) || !Fp.isValid(y))
        throw new Error("bad point: x or y not field elements");
      if (!isValidXY(x, y))
        throw new Error("bad point: equation left != right");
      if (!p.isTorsionFree())
        throw new Error("bad point: not in prime-order subgroup");
      validityCache.add(p);
    }
    hasEvenY() {
      const { y } = this.toAffine();
      if (!Fp.isOdd)
        throw new Error("Field doesn't support isOdd");
      return !Fp.isOdd(y);
    }
    /** Compare one point to another. */
    equals(other) {
      aprjpoint(other);
      const { X: X1, Y: Y1, Z: Z1 } = this;
      const { X: X2, Y: Y2, Z: Z2 } = other;
      const U1 = Fp.eql(Fp.mul(X1, Z2), Fp.mul(X2, Z1));
      const U2 = Fp.eql(Fp.mul(Y1, Z2), Fp.mul(Y2, Z1));
      return U1 && U2;
    }
    /** Flips point to one corresponding to (x, -y) in Affine coordinates. */
    negate() {
      return new Point(this.X, Fp.neg(this.Y), this.Z);
    }
    // Renes-Costello-Batina exception-free doubling formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 3
    // Cost: 8M + 3S + 3*a + 2*b3 + 15add.
    double() {
      const { X: X1, Y: Y1, Z: Z1 } = this;
      let X3 = Fp.ZERO, Y3 = Fp.ZERO, Z3 = Fp.ZERO;
      let t0 = Fp.mul(X1, X1);
      let t1 = Fp.mul(Y1, Y1);
      let t2 = Fp.mul(Z1, Z1);
      let t3 = Fp.mul(X1, Y1);
      t3 = Fp.add(t3, t3);
      Z3 = Fp.mul(X1, Z1);
      Z3 = Fp.add(Z3, Z3);
      X3 = mulA(Z3);
      Y3 = Fp.mul(b3, t2);
      Y3 = Fp.add(X3, Y3);
      X3 = Fp.sub(t1, Y3);
      Y3 = Fp.add(t1, Y3);
      Y3 = Fp.mul(X3, Y3);
      X3 = Fp.mul(t3, X3);
      Z3 = Fp.mul(b3, Z3);
      t2 = mulA(t2);
      t3 = Fp.sub(t0, t2);
      t3 = mulA(t3);
      t3 = Fp.add(t3, Z3);
      Z3 = Fp.add(t0, t0);
      t0 = Fp.add(Z3, t0);
      t0 = Fp.add(t0, t2);
      t0 = Fp.mul(t0, t3);
      Y3 = Fp.add(Y3, t0);
      t2 = Fp.mul(Y1, Z1);
      t2 = Fp.add(t2, t2);
      t0 = Fp.mul(t2, t3);
      X3 = Fp.sub(X3, t0);
      Z3 = Fp.mul(t2, t1);
      Z3 = Fp.add(Z3, Z3);
      Z3 = Fp.add(Z3, Z3);
      return new Point(X3, Y3, Z3);
    }
    // Renes-Costello-Batina exception-free addition formula.
    // There is 30% faster Jacobian formula, but it is not complete.
    // https://eprint.iacr.org/2015/1060, algorithm 1
    // Cost: 12M + 0S + 3*a + 3*b3 + 23add.
    add(other) {
      aprjpoint(other);
      const { X: X1, Y: Y1, Z: Z1 } = this;
      const { X: X2, Y: Y2, Z: Z2 } = other;
      let X3 = Fp.ZERO, Y3 = Fp.ZERO, Z3 = Fp.ZERO;
      let t0 = Fp.mul(X1, X2);
      let t1 = Fp.mul(Y1, Y2);
      let t2 = Fp.mul(Z1, Z2);
      let t3 = Fp.add(X1, Y1);
      let t4 = Fp.add(X2, Y2);
      t3 = Fp.mul(t3, t4);
      t4 = Fp.add(t0, t1);
      t3 = Fp.sub(t3, t4);
      t4 = Fp.add(X1, Z1);
      let t5 = Fp.add(X2, Z2);
      t4 = Fp.mul(t4, t5);
      t5 = Fp.add(t0, t2);
      t4 = Fp.sub(t4, t5);
      t5 = Fp.add(Y1, Z1);
      X3 = Fp.add(Y2, Z2);
      t5 = Fp.mul(t5, X3);
      X3 = Fp.add(t1, t2);
      t5 = Fp.sub(t5, X3);
      Z3 = mulA(t4);
      X3 = Fp.mul(b3, t2);
      Z3 = Fp.add(X3, Z3);
      X3 = Fp.sub(t1, Z3);
      Z3 = Fp.add(t1, Z3);
      Y3 = Fp.mul(X3, Z3);
      t1 = Fp.add(t0, t0);
      t1 = Fp.add(t1, t0);
      t2 = mulA(t2);
      t4 = Fp.mul(b3, t4);
      t1 = Fp.add(t1, t2);
      t2 = Fp.sub(t0, t2);
      t2 = mulA(t2);
      t4 = Fp.add(t4, t2);
      t0 = Fp.mul(t1, t4);
      Y3 = Fp.add(Y3, t0);
      t0 = Fp.mul(t5, t4);
      X3 = Fp.mul(t3, X3);
      X3 = Fp.sub(X3, t0);
      t0 = Fp.mul(t3, t1);
      Z3 = Fp.mul(t5, Z3);
      Z3 = Fp.add(Z3, t0);
      return new Point(X3, Y3, Z3);
    }
    subtract(other) {
      aprjpoint(other);
      return this.add(other.negate());
    }
    is0() {
      return this.equals(Point.ZERO);
    }
    /**
     * Constant time multiplication.
     * Uses precomputed tables (signed fixed-window wNAF) when available.
     * Uses scalar blinding and avoids endomorphism splitting in the secret-scalar path.
     * @param scalar - by which the point would be multiplied
     * @returns New point
     */
    multiply(scalar) {
      if (!Fn.isValidNot0(scalar))
        throw new RangeError("invalid scalar: out of range");
      const { p, f } = wnaf.mulSecret(this, scalar, cofactor, normalize2);
      return normalize2([p, f])[0];
    }
    /**
     * Non-constant-time multiplication. Uses width-4 wNAF with GLV endomorphism splitting
     * when available (two half-width scalars sharing one halved doubling chain).
     * It's faster, but should only be used when you don't care about
     * an exposed secret key e.g. sig verification, which works over *public* keys.
     */
    multiplyUnsafe(scalar) {
      const p = this;
      const sc = scalar;
      if (!Fn.isValid(sc))
        throw new RangeError("invalid scalar: out of range");
      if (sc === _0n4 || p.is0())
        return Point.ZERO;
      if (sc === _1n4)
        return p;
      if (wnaf.hasWindowSize(this))
        return wnaf.mulUnsafe(p, sc, normalize2);
      const points = [];
      const scalars = [];
      pushWnafPair(points, scalars, p, sc);
      return mulAddUnsafe(Point, points, scalars);
    }
    /**
     * Non-constant-time double-scalar multiplication `a⋅this + b⋅other` (Strauss–Shamir).
     * Both walks share one doubling chain via {@link mulAddUnsafe}, and GLV endomorphism
     * (when available) halves the chain again by splitting each scalar into two half-width
     * parts. Used by ECDSA verification and public-key recovery for `R = u1⋅G + u2⋅P`.
     * Only for public scalars.
     */
    mulAddUnsafe(a, other, b) {
      aprjpoint(other);
      const points = [];
      const scalars = [];
      pushWnafPair(points, scalars, this, a);
      pushWnafPair(points, scalars, other, b);
      return mulAddUnsafe(Point, points, scalars);
    }
    /**
     * Converts Projective point to affine (x, y) coordinates.
     * (X, Y, Z) ∋ (x=X/Z, y=Y/Z).
     * @param invertedZ - Z^-1 (inverted zero) - optional, precomputation is useful for invertBatch
     */
    toAffine(invertedZ) {
      const p = this;
      let iz = invertedZ;
      if (iz != null && !Fp.isValid(iz))
        throw new RangeError('"invertedZ" expected valid field element');
      const { X, Y, Z } = p;
      if (Fp.eql(Z, Fp.ONE))
        return { x: X, y: Y };
      const is0 = p.is0();
      if (iz == null)
        iz = is0 ? Fp.ONE : Fp.inv(Z);
      const x = Fp.mul(X, iz);
      const y = Fp.mul(Y, iz);
      const zz = Fp.mul(Z, iz);
      if (is0)
        return { x: Fp.ZERO, y: Fp.ZERO };
      if (!Fp.eql(zz, Fp.ONE))
        throw new Error("invZ was invalid");
      return { x, y };
    }
    /**
     * Checks whether Point is free of torsion elements (is in prime subgroup).
     * Always torsion-free for cofactor=1 curves.
     */
    isTorsionFree() {
      if (cofactor === _1n4)
        return true;
      if (isTorsionFree)
        return isTorsionFree(Point, this);
      return wnaf.mulUnsafe(this, CURVE_ORDER).is0();
    }
    clearCofactor() {
      if (cofactor === _1n4)
        return this;
      if (clearCofactor)
        return clearCofactor(Point, this);
      return this.multiplyUnsafe(cofactor);
    }
    isSmallOrder() {
      if (cofactor === _1n4)
        return this.is0();
      return this.clearCofactor().is0();
    }
    toBytes(isCompressed = true) {
      abool(isCompressed, "isCompressed");
      this.assertValidity();
      return encodePoint(Point, this, isCompressed);
    }
    toHex(isCompressed = true) {
      return bytesToHex2(this.toBytes(isCompressed));
    }
    toString() {
      return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
    }
  }
  const normalize2 = (points) => normalizeZ(Point, points);
  const wnaf = new ScalarMultiplier(Point, randomBytes3);
  if (wnaf.bits >= 6)
    Point.BASE.precompute(6);
  Object.freeze(Point.prototype);
  Object.freeze(Point);
  return Point;
}
function pprefix(hasEvenY) {
  return Uint8Array.of(hasEvenY ? 2 : 3);
}
function getWLengths(Fp, Fn) {
  return {
    secretKey: Fn.BYTES,
    publicKey: 1 + Fp.BYTES,
    publicKeyUncompressed: 1 + 2 * Fp.BYTES,
    publicKeyHasPrefix: true,
    // Raw compact `(r || s)` signature width; DER and recovered signatures use
    // different lengths outside this helper.
    signature: 2 * Fn.BYTES
  };
}

// node_modules/@noble/curves/secp256k1.js
/*! noble-curves - MIT License (c) 2022 Paul Miller (paulmillr.com) */
var secp256k1_CURVE = {
  p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"),
  n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"),
  h: BigInt(1),
  a: BigInt(0),
  b: BigInt(7),
  Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"),
  Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8")
};
var secp256k1_ENDO = {
  beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"),
  basises: [
    [BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")],
    [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]
  ]
};
var _0n5 = /* @__PURE__ */ BigInt(0);
var _2n3 = /* @__PURE__ */ BigInt(2);
function sqrtMod(y) {
  const P = secp256k1_CURVE.p;
  const _3n3 = BigInt(3), _6n = BigInt(6), _11n = BigInt(11), _22n = BigInt(22);
  const _23n = BigInt(23), _44n = BigInt(44), _88n = BigInt(88);
  const b2 = y * y * y % P;
  const b3 = b2 * b2 * y % P;
  const b6 = pow2(b3, _3n3, P) * b3 % P;
  const b9 = pow2(b6, _3n3, P) * b3 % P;
  const b11 = pow2(b9, _2n3, P) * b2 % P;
  const b22 = pow2(b11, _11n, P) * b11 % P;
  const b44 = pow2(b22, _22n, P) * b22 % P;
  const b88 = pow2(b44, _44n, P) * b44 % P;
  const b176 = pow2(b88, _88n, P) * b88 % P;
  const b220 = pow2(b176, _44n, P) * b44 % P;
  const b223 = pow2(b220, _3n3, P) * b3 % P;
  const t1 = pow2(b223, _23n, P) * b22 % P;
  const t2 = pow2(t1, _6n, P) * b2 % P;
  const root = pow2(t2, _2n3, P);
  if (!Fpk1.eql(Fpk1.sqr(root), y))
    throw new Error("Cannot find square root");
  return root;
}
var Fpk1 = /* @__PURE__ */ Field(secp256k1_CURVE.p, { sqrt: sqrtMod });
var Pointk1 = /* @__PURE__ */ weierstrass(secp256k1_CURVE, {
  Fp: Fpk1,
  endo: secp256k1_ENDO
});
var TAGGED_HASH_PREFIXES = /* @__PURE__ */ Object.create(null);
function taggedHash(tag, ...messages) {
  let tagP = TAGGED_HASH_PREFIXES[tag];
  if (tagP === void 0) {
    const tagH = sha256(asciiToBytes(tag));
    tagP = concatBytes2(tagH, tagH);
    TAGGED_HASH_PREFIXES[tag] = tagP;
  }
  return sha256(concatBytes2(tagP, ...messages));
}
var pointToBytes = (point) => point.toBytes(true).slice(1);
var affineXToBytes = ({ x }) => Fpk1.toBytes(x);
var hasEven = (y) => !Fpk1.isOdd(y);
function schnorrGetExtPubKey(priv) {
  const { Fn, BASE } = Pointk1;
  const d_ = Fn.fromBytes(abytes2(priv, 32, "secretKey"));
  const p = BASE.multiply(d_);
  const affine = p.toAffine();
  const scalar = hasEven(affine.y) ? d_ : Fn.neg(d_);
  return { scalar, bytes: affineXToBytes(affine) };
}
function lift_x(x) {
  const Fp = Fpk1;
  if (!Fp.isValidNot0(x))
    throw new Error("invalid x: Fail if x \u2265 p");
  const xx = Fp.sqr(x);
  const c = Fp.add(Fp.mulN(xx, x), BigInt(7));
  let y = Fp.sqrt(c);
  if (!hasEven(y))
    y = Fp.neg(y);
  const p = Pointk1.fromAffine({ x, y });
  p.assertValidity();
  return p;
}
var num = bytesToNumberBE;
function challenge(...args) {
  return Pointk1.Fn.create(num(taggedHash("BIP0340/challenge", ...args)));
}
function schnorrGetPublicKey(secretKey) {
  return schnorrGetExtPubKey(secretKey).bytes;
}
function schnorrSign(message, secretKey, auxRand = randomBytes(32)) {
  const { Fn, BASE } = Pointk1;
  const m = copyBytes(abytes2(message, void 0, "message"));
  const { bytes: px, scalar: d } = schnorrGetExtPubKey(secretKey);
  const a = abytes2(auxRand, 32, "auxRand");
  const t = Fn.toBytes(d ^ num(taggedHash("BIP0340/aux", a)));
  const rand = taggedHash("BIP0340/nonce", t, px, m);
  const k_ = Fn.create(num(rand));
  if (k_ === _0n5)
    throw new Error("sign failed: k is zero");
  const p = BASE.multiply(k_);
  const affine = p.toAffine();
  const k = hasEven(affine.y) ? k_ : Fn.neg(k_);
  const rx = affineXToBytes(affine);
  const e = challenge(rx, px, m);
  const sig = new Uint8Array(64);
  sig.set(rx, 0);
  sig.set(Fn.toBytes(Fn.create(k + e * d)), 32);
  if (!schnorrVerify(sig, m, px))
    throw new Error("sign: Invalid signature produced");
  return sig;
}
function schnorrVerify(signature, message, publicKey) {
  const { Fp, Fn, BASE } = Pointk1;
  const sig = abytes2(signature, 64, "signature");
  const m = abytes2(message, void 0, "message");
  const pub = abytes2(publicKey, 32, "publicKey");
  try {
    const P = lift_x(num(pub));
    const rBytes = sig.subarray(0, 32);
    const r = num(rBytes);
    if (!Fp.isValidNot0(r))
      return false;
    const s = num(sig.subarray(32, 64));
    if (!Fn.isValidNot0(s))
      return false;
    const e = challenge(rBytes, pointToBytes(P), m);
    const R = BASE.mulAddUnsafe(s, P, Fn.neg(e));
    const { x, y } = R.toAffine();
    if (R.is0() || !hasEven(y) || !Fp.eql(x, r))
      return false;
    return true;
  } catch (error) {
    return false;
  }
}
var schnorr = /* @__PURE__ */ (() => {
  const size = 32;
  const seedLength = 48;
  const randomSecretKey = (seed) => {
    seed = seed === void 0 ? randomBytes(seedLength) : seed;
    return mapHashToField(abytes2(seed, seedLength, "seed"), secp256k1_CURVE.n);
  };
  return Object.freeze({
    keygen: createKeygen(randomSecretKey, schnorrGetPublicKey),
    getPublicKey: schnorrGetPublicKey,
    sign: schnorrSign,
    verify: schnorrVerify,
    Point: Pointk1,
    utils: Object.freeze({
      randomSecretKey,
      taggedHash,
      lift_x,
      pointToBytes
    }),
    lengths: Object.freeze({
      secretKey: size,
      publicKey: size,
      publicKeyHasPrefix: false,
      signature: size * 2,
      seed: seedLength
    })
  });
})();

// packages/cli/src/item-files.ts
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// packages/core/dist/constants.js
var WORLD_KIND = 37300;
var CURATION_SET_KIND = 30004;
var SCHEMAS = {
  manifest: "nswp/manifest/0.3",
  portal: "nswp/portal/0.3",
  arrival: "nswp/arrival/0.3"
};
var VISITOR_DEFAULTS = Object.freeze({
  deskIntense: true,
  handPointers: false,
  notificationSounds: false
});
var WELL_KNOWN_PATH = "/.well-known/nswp.json";
var KIT_VERSION = "0.189.0";
function parseKitVersion(v) {
  const m = typeof v === "string" ? /^(\d{1,4})\.(\d{1,4})\.(\d{1,4})$/.exec(v) : null;
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}
function kitAge(theirs, mine = KIT_VERSION) {
  const a = parseKitVersion(theirs);
  const b = parseKitVersion(mine);
  if (!a || !b)
    return "unknown";
  const d = a[0] - b[0] || a[1] - b[1];
  return d === 0 ? "same" : d < 0 ? "older" : "newer";
}
var MODES = ["2d", "inline-3d", "immersive-vr", "immersive-ar"];
var CAPABILITIES = [
  "webxr",
  "rooms",
  "multiplayer",
  "voice",
  "spatial-portals",
  "avatars",
  "entry-assertion",
  "payments",
  "home",
  // What a door can say a world offers (offers.ts): each a claim, like the rest, and said only by a world that does it.
  "saves",
  "scores",
  "achievements",
  "tips"
];
var AUDIENCES = ["kids", "general", "adult"];
var ITEM_RULES = ["none", "allowed", "play"];
var SELLING_OPEN = false;
function cleanItemsRule(rule) {
  if (rule === void 0 || rule === null)
    return "allowed";
  return typeof rule === "string" && ITEM_RULES.includes(rule) ? rule : "none";
}
var WORLD_DISCOVERY = ["open", "doors"];
var CATEGORIES = ["game", "experience", "social", "app", "site"];
var COMFORT = {
  locomotion: ["stationary", "teleport", "smooth", "vehicle"],
  intensity: ["low", "medium", "high"],
  seated: ["supported", "required", "unsupported"]
};
var INPUTS = ["controllers", "hands", "gaze", "keyboard-mouse", "touch", "gamepad"];
var PERF_TIERS = ["mobile", "standalone", "desktop"];
var STATUSES = ["live", "beta", "maintenance", "retired"];
var PREVIEW_TYPES = ["pano", "flat", "pano-soft"];
var PREVIEW_LIMITS = {
  pano: { width: 4096, height: 2048, bytes: 2 * 1024 * 1024 },
  flat: { width: 1920, height: 1080, bytes: 500 * 1024 },
  "pano-soft": { width: 256, height: 128, bytes: 16 * 1024 }
};
var LIMITS = {
  manifestBytes: 64 * 1024,
  arrivalChars: 16 * 1024,
  maxReceipts: 8,
  /** Keys a visitor's client may say they have blocked, in one arrival. */
  maxBlocked: 64,
  /** Keys a world may report as newly blocked, on one link. */
  maxBlockedOnLink: 16,
  maxIdLength: 128,
  maxTitleLength: 200,
  maxUrlLength: 2048,
  assertionTtlSec: 60,
  assertionFutureSkewSec: 10,
  minNonceLength: 16
};

// packages/core/dist/result.js
var NswpError = class extends Error {
  code;
  retryable;
  details;
  constructor(code, message, opts = {}) {
    super(message, opts.cause === void 0 ? void 0 : { cause: opts.cause });
    this.name = "NswpError";
    this.code = code;
    this.retryable = opts.retryable ?? false;
    if (opts.details)
      this.details = opts.details;
  }
};
var Collector = class {
  errors = [];
  warnings = [];
  error(code, path, message) {
    this.errors.push({ code, path, message });
  }
  warn(code, path, message) {
    this.warnings.push({ code, path, message });
  }
  result(value) {
    return this.errors.length > 0 ? { ok: false, errors: this.errors, warnings: this.warnings } : { ok: true, value, warnings: this.warnings };
  }
};
function isPlainObject(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

// packages/core/dist/event.js
var HEX64 = /^[0-9a-f]{64}$/;
var HEX128 = /^[0-9a-f]{128}$/;
function isHex64(v) {
  return typeof v === "string" && HEX64.test(v);
}
function isPublicKey(v) {
  if (!isHex64(v))
    return false;
  try {
    schnorr.utils.lift_x(BigInt(`0x${v}`));
    return true;
  } catch {
    return false;
  }
}
function nowSeconds() {
  return Math.floor(Date.now() / 1e3);
}
function serializeEvent(e) {
  return JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content]);
}
function getEventHash(e) {
  return bytesToHex(sha256(utf8ToBytes(serializeEvent(e))));
}
function getPublicKey(secretKey) {
  return bytesToHex(schnorr.getPublicKey(secretKey));
}
function finalizeEvent(template, secretKey, auxRand) {
  const pubkey = getPublicKey(secretKey);
  const unsigned = {
    kind: template.kind,
    created_at: template.created_at,
    tags: template.tags,
    content: template.content,
    pubkey
  };
  const id = getEventHash(unsigned);
  const sig = bytesToHex(schnorr.sign(hexToBytes(id), secretKey, auxRand));
  return { ...unsigned, id, sig };
}
function hasEventShape(v) {
  if (typeof v !== "object" || v === null)
    return false;
  const e = v;
  return Number.isInteger(e.kind) && e.kind >= 0 && Number.isInteger(e.created_at) && typeof e.content === "string" && Array.isArray(e.tags) && e.tags.every((t) => Array.isArray(t) && t.every((x) => typeof x === "string")) && isHex64(e.pubkey) && isHex64(e.id) && typeof e.sig === "string" && HEX128.test(e.sig);
}
var VERIFIED_MOST = 4096;
var verified = /* @__PURE__ */ new Set();
var verifyCounts = { checked: 0, remembered: 0, known: 0 };
var foundGood = /* @__PURE__ */ new WeakMap();
var unchangedSince = (e, was) => {
  if (e.id !== was.id || e.sig !== was.sig || e.pubkey !== was.pubkey || e.kind !== was.kind || e.created_at !== was.created_at || e.content !== was.content)
    return false;
  const tags = e.tags;
  if (!Array.isArray(tags) || tags.length !== was.tags.length)
    return false;
  for (let i = 0; i < tags.length; i++) {
    const tag = tags[i];
    const then = was.tags[i];
    if (!Array.isArray(tag) || tag.length !== then.length)
      return false;
    for (let j = 0; j < tag.length; j++)
      if (tag[j] !== then[j])
        return false;
  }
  return true;
};
function verifyEvent(v) {
  if (typeof v === "object" && v !== null) {
    const was = foundGood.get(v);
    if (was) {
      if (unchangedSince(v, was)) {
        verifyCounts.known++;
        return true;
      }
      foundGood.delete(v);
    }
  }
  const ok = verifyInFull(v);
  if (ok) {
    const e = v;
    foundGood.set(e, { id: e.id, sig: e.sig, pubkey: e.pubkey, kind: e.kind, created_at: e.created_at, content: e.content, tags: e.tags.map((t) => t.slice()) });
  }
  return ok;
}
function verifyInFull(v) {
  if (!hasEventShape(v))
    return false;
  if (getEventHash(v) !== v.id)
    return false;
  const key = v.id + v.sig + v.pubkey;
  if (verified.has(key)) {
    verifyCounts.remembered++;
    return true;
  }
  verifyCounts.checked++;
  let ok;
  try {
    ok = schnorr.verify(hexToBytes(v.sig), hexToBytes(v.id), hexToBytes(v.pubkey));
  } catch {
    return false;
  }
  if (ok) {
    if (verified.size >= VERIFIED_MOST)
      verified.delete(verified.values().next().value);
    verified.add(key);
  }
  return ok;
}
function getTags(e, name) {
  return e.tags.filter((t) => t[0] === name);
}
function getTagValue(e, name) {
  return e.tags.find((t) => t[0] === name)?.[1];
}

// node_modules/@scure/base/index.js
/*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) */
var freeze = (fn) => Object.freeze(fn());
function isBytes3(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a && a.BYTES_PER_ELEMENT === 1;
}
function abytes3(b) {
  if (!isBytes3(b))
    throw new TypeError("Uint8Array expected");
}
function isArrayOf(isString, arr) {
  if (!Array.isArray(arr))
    return false;
  if (arr.length === 0)
    return true;
  if (isString) {
    return arr.every((item) => typeof item === "string");
  } else {
    return arr.every((item) => Number.isSafeInteger(item));
  }
}
function afn(input) {
  if (typeof input !== "function")
    throw new TypeError("function expected");
  return true;
}
function astr(label, input) {
  if (typeof input !== "string")
    throw new TypeError(`${label}: string expected`);
  return true;
}
function anumber3(n, title = "number") {
  if (typeof n !== "number")
    throw new TypeError(`${title}: expected number, got ${typeof n}`);
  if (!Number.isSafeInteger(n))
    throw new RangeError(`${title}: expected safe integer, got ${n}`);
}
function anumArr(label, input) {
  if (!isArrayOf(false, input))
    throw new TypeError(`${label}: array of numbers expected`);
}
var powers = /* @__PURE__ */ (() => {
  let res = [];
  for (let i = 0; i < 40; i++)
    res.push(2 ** i);
  return res;
})();
function u8ToNumArr(u8, len = u8.length) {
  const res = new Array(len);
  for (let i = 0; i < len; i++)
    res[i] = u8[i];
  return res;
}
var asciiDecoder = /* @__PURE__ */ (() => {
  try {
    const decoder4 = new TextDecoder();
    return decoder4.decode(Uint8Array.of(65, 48, 43, 127)) === "A0+\x7F" ? decoder4 : void 0;
  } catch (e) {
    return void 0;
  }
})();
var B2S_CHUNK = 8192;
function charcodesToString(codes) {
  const len = codes.length;
  if (asciiDecoder !== void 0 && len >= 12)
    return asciiDecoder.decode(codes);
  if (len <= B2S_CHUNK)
    return String.fromCharCode.apply(null, codes);
  let res = "";
  for (let i = 0; i < len; i += B2S_CHUNK)
    res += String.fromCharCode.apply(null, codes.subarray(i, i + B2S_CHUNK));
  return res;
}
function radix2(bits) {
  anumber3(bits);
  if (bits <= 0 || bits > 8)
    throw new RangeError("radix2: bits should be in (0..8]");
  const mask = powers[bits] - 1;
  return {
    encode: (bytes) => {
      abytes3(bytes);
      const len = bytes.length;
      const res = new Uint8Array(Math.ceil(len * 8 / bits));
      let carry = 0;
      let pos = 0;
      let j = 0;
      for (let i = 0; i < len; ) {
        if (i + 2 < len) {
          carry = carry << 24 | bytes[i] << 16 | bytes[i + 1] << 8 | bytes[i + 2];
          pos += 24;
          i += 3;
        } else {
          carry = (carry << 8 | bytes[i]) & 65535;
          pos += 8;
          i++;
        }
        for (; ; ) {
          pos -= bits;
          res[j++] = carry >> pos & mask;
          if (pos < bits)
            break;
        }
      }
      if (pos > 0)
        res[j] = carry << bits - pos & mask;
      return res;
    },
    decode: (digits) => {
      const len = digits.length;
      const res = new Uint8Array(Math.floor(len * bits / 8));
      let carry = 0;
      let pos = 0;
      let j = 0;
      for (let i = 0; i < len; i++) {
        carry = (carry << bits | digits[i]) & 65535;
        pos += bits;
        for (; pos >= 8; pos -= 8)
          res[j++] = carry >> pos - 8 & 255;
      }
      carry = carry << 8 - pos & 255;
      if (pos >= bits)
        throw new Error("Excess padding");
      if (carry > 0)
        throw new Error(`Non-zero padding: ${carry}`);
      return res;
    }
  };
}
function alphabet(letters, aliases) {
  const len = letters.length;
  if (len > 128)
    throw new Error("alphabet: max 128 letters");
  const encTable = new Uint8Array(len);
  const decTable = new Int8Array(128).fill(-1);
  for (let i = 0; i < len; i++) {
    const code = letters.charCodeAt(i);
    if (letters.codePointAt(i) !== code || code > 127)
      throw new Error("alphabet: single-char ASCII letters only");
    encTable[i] = code;
    decTable[code] = i;
  }
  if (aliases !== void 0) {
    for (const alias of Object.keys(aliases)) {
      const code = alias.charCodeAt(0);
      const target = decTable[aliases[alias].charCodeAt(0)];
      if (alias.length !== 1 || code > 127 || target === void 0 || target === -1)
        throw new Error(`alphabet: invalid alias ${alias}`);
      decTable[code] = target;
    }
  }
  return {
    encode: (digits) => {
      const codes = new Uint8Array(digits.length);
      for (let i = 0; i < digits.length; i++) {
        const d = digits[i];
        const code = encTable[d];
        if (code === void 0)
          throw new Error(`alphabet.encode: invalid digit ${d}`);
        codes[i] = code;
      }
      return charcodesToString(codes);
    },
    decode: (input) => {
      astr("decode", input);
      const slen = input.length;
      const digits = new Uint8Array(slen);
      for (let i = 0; i < slen; i++) {
        const code = input.charCodeAt(i);
        const digit = code < 128 ? decTable[code] : -1;
        if (digit === -1)
          throw new Error(`Unknown letter "${input[i]}". Allowed: ${letters}`);
        digits[i] = digit;
      }
      return digits;
    }
  };
}
function unsafeWrapper(fn) {
  afn(fn);
  return function(...args) {
    try {
      return fn.apply(null, args);
    } catch (e) {
    }
  };
}
var BECH_ALPHABET = /* @__PURE__ */ alphabet("qpzry9x8gf2tvdw0s3jn54khce6mua7l");
var BECH_UPPERCASE_PRINTABLE = /^[\x21-\x60\x7b-\x7e]+$/;
function assertBech32Printable(label, value) {
  for (let i = 0; i < value.length; i++) {
    const c = value.charCodeAt(i);
    if (c < 33 || c > 126)
      throw new Error(`${label}: printable ASCII expected`);
  }
}
function wordsToU8(words) {
  const len = words.length;
  const res = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    const w = words[i];
    if (w < 0 || w >= 32)
      throw new Error(`alphabet.encode: invalid digit ${w}`);
    res[i] = w;
  }
  return res;
}
var POLYMOD_GENERATORS = [996825010, 642813549, 513874426, 1027748829, 705979059];
function bech32Polymod(pre) {
  const b = pre >> 25;
  let chk = (pre & 33554431) << 5;
  for (let i = 0; i < POLYMOD_GENERATORS.length; i++) {
    if ((b >> i & 1) === 1)
      chk ^= POLYMOD_GENERATORS[i];
  }
  return chk;
}
function bechChecksum(prefix, words, encodingConst = 1) {
  const len = prefix.length;
  let chk = 1;
  for (let i = 0; i < len; i++) {
    const c = prefix.charCodeAt(i);
    if (c < 33 || c > 126)
      throw new Error(`Invalid prefix (${prefix})`);
    chk = bech32Polymod(chk) ^ c >> 5;
  }
  chk = bech32Polymod(chk);
  for (let i = 0; i < len; i++)
    chk = bech32Polymod(chk) ^ prefix.charCodeAt(i) & 31;
  for (let v of words)
    chk = bech32Polymod(chk) ^ v;
  for (let i = 0; i < 6; i++)
    chk = bech32Polymod(chk);
  chk ^= encodingConst;
  const sum = new Uint8Array(6);
  for (let i = 0; i < 6; i++)
    sum[i] = chk >>> 5 * (5 - i) & 31;
  return BECH_ALPHABET.encode(sum);
}
function genBech32(encoding) {
  const ENCODING_CONST = encoding === "bech32" ? 1 : 734539939;
  const _words = radix2(5);
  const toWords = (from) => {
    abytes3(from);
    const len = from.length;
    const res = new Array(Math.ceil(len * 8 / 5));
    let carry = 0;
    let pos = 0;
    let j = 0;
    for (let i = 0; i < len; i++) {
      carry = carry << 8 | from[i];
      pos += 8;
      for (; pos >= 5; pos -= 5)
        res[j++] = carry >> pos - 5 & 31;
    }
    if (pos > 0)
      res[j] = carry << 5 - pos & 31;
    return res;
  };
  const fromWords = (to) => {
    anumArr("radix2.decode", to);
    const len = to.length;
    const digits = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      const w = to[i];
      if (w < 0 || w >= 32)
        throw new Error(`convertRadix2: invalid word=${w}`);
      digits[i] = w;
    }
    return _words.decode(digits);
  };
  const fromWordsUnsafe = unsafeWrapper(fromWords);
  function encode(prefix, words, limit = 90) {
    astr("bech32.encode prefix", prefix);
    if (limit !== false)
      anumber3(limit, "limit");
    if (isBytes3(words))
      words = u8ToNumArr(words);
    anumArr("bech32.encode", words);
    const plen = prefix.length;
    if (plen === 0)
      throw new TypeError(`Invalid prefix length ${plen}`);
    const actualLength = plen + 7 + words.length;
    if (limit !== false && actualLength > limit)
      throw new TypeError(`Length ${actualLength} exceeds limit ${limit}`);
    assertBech32Printable("bech32.encode prefix", prefix);
    const lowered = prefix.toLowerCase();
    const sum = bechChecksum(lowered, words, ENCODING_CONST);
    return `${lowered}1${BECH_ALPHABET.encode(wordsToU8(words))}${sum}`;
  }
  function decode(str2, limit = 90) {
    astr("bech32.decode input", str2);
    if (limit !== false)
      anumber3(limit, "limit");
    const slen = str2.length;
    if (slen < 8 || limit !== false && slen > limit)
      throw new TypeError(`invalid string length ${slen}, expected (8..${limit})`);
    const lowered = str2.toLowerCase();
    if (str2 !== lowered) {
      if (!BECH_UPPERCASE_PRINTABLE.test(str2)) {
        assertBech32Printable("bech32.decode input", str2);
        throw new Error(`mixed-case string not allowed`);
      }
    }
    const sepIndex = lowered.lastIndexOf("1");
    if (sepIndex === 0 || sepIndex === -1)
      throw new Error(`invalid separator "1"`);
    const prefix = lowered.slice(0, sepIndex);
    const data = lowered.slice(sepIndex + 1);
    if (data.length < 6)
      throw new Error("invalid data length");
    const digits = BECH_ALPHABET.decode(data);
    const words = u8ToNumArr(digits, digits.length - 6);
    const sum = bechChecksum(prefix, words, ENCODING_CONST);
    if (!data.endsWith(sum))
      throw new Error(`Invalid checksum in ${str2}`);
    return { prefix, words };
  }
  const decodeUnsafe = unsafeWrapper(decode);
  function decodeToBytes(str2, limit = 90) {
    const { prefix, words } = decode(str2, limit);
    return {
      prefix,
      words,
      bytes: fromWords(words)
    };
  }
  function encodeFromBytes(prefix, bytes) {
    return encode(prefix, toWords(bytes));
  }
  return {
    encode,
    decode,
    encodeFromBytes,
    decodeToBytes,
    decodeUnsafe,
    fromWords,
    fromWordsUnsafe,
    toWords
  };
}
var bech32 = /* @__PURE__ */ freeze(() => genBech32("bech32"));

// packages/core/dist/nip19.js
var BECH32_LIMIT = 5e3;
var decoder = new TextDecoder();
function encodeNaddr(p) {
  if (!isHex64(p.pubkey))
    throw new NswpError("invalid_pubkey", "pubkey must be 64 lowercase hex characters");
  if (!Number.isInteger(p.kind) || p.kind < 0 || p.kind > 4294967295)
    throw new NswpError("invalid_kind", "kind out of range");
  const parts2 = [];
  const tlv = (type, value) => {
    if (value.length > 255)
      throw new NswpError("tlv_too_long", `TLV value for type ${type} exceeds 255 bytes`);
    parts2.push(Uint8Array.of(type, value.length), value);
  };
  tlv(0, utf8ToBytes(p.identifier));
  for (const r of p.relays ?? [])
    tlv(1, utf8ToBytes(r));
  tlv(2, hexToBytes(p.pubkey));
  const kind = new Uint8Array(4);
  new DataView(kind.buffer).setUint32(0, p.kind, false);
  tlv(3, kind);
  const bytes = new Uint8Array(parts2.reduce((n, a) => n + a.length, 0));
  let off = 0;
  for (const a of parts2) {
    bytes.set(a, off);
    off += a.length;
  }
  return bech32.encode("naddr", bech32.toWords(bytes), BECH32_LIMIT);
}
function decodeNaddr(s) {
  let decoded;
  try {
    decoded = bech32.decode(s, BECH32_LIMIT);
  } catch (cause) {
    throw new NswpError("naddr_invalid", "not a valid bech32 string", { cause });
  }
  if (decoded.prefix !== "naddr")
    throw new NswpError("naddr_invalid", `expected naddr, got ${decoded.prefix}`);
  const bytes = bech32.fromWords(decoded.words);
  let identifier;
  let pubkey;
  let kind;
  const relays = [];
  for (let i = 0; i < bytes.length; ) {
    const type = bytes[i];
    const len = bytes[i + 1];
    if (len === void 0 || i + 2 + len > bytes.length)
      throw new NswpError("naddr_invalid", "truncated TLV");
    const value = bytes.slice(i + 2, i + 2 + len);
    if (type === 0)
      identifier = decoder.decode(value);
    else if (type === 1)
      relays.push(decoder.decode(value));
    else if (type === 2 && len === 32)
      pubkey = bytesToHex(value);
    else if (type === 3 && len === 4)
      kind = new DataView(value.buffer, value.byteOffset, 4).getUint32(0, false);
    i += 2 + len;
  }
  if (identifier === void 0 || pubkey === void 0 || kind === void 0) {
    throw new NswpError("naddr_invalid", "naddr is missing identifier, author or kind");
  }
  return relays.length ? { kind, pubkey, identifier, relays } : { kind, pubkey, identifier };
}
function decodeNpub(s) {
  const text2 = s.trim();
  const real = (hex) => {
    if (!isPublicKey(hex))
      throw new NswpError("npub_invalid", "not a public key: no key has that value");
    return hex;
  };
  if (/^[0-9a-f]{64}$/i.test(text2))
    return real(text2.toLowerCase());
  let decoded;
  try {
    decoded = bech32.decode(text2, BECH32_LIMIT);
  } catch (cause) {
    throw new NswpError("npub_invalid", "not a public key: expected npub1\u2026 or 64 hex characters", { cause });
  }
  const bytes = bech32.fromWords(decoded.words);
  if (decoded.prefix !== "npub" || bytes.length !== 32)
    throw new NswpError("npub_invalid", "not a public key: expected npub1\u2026 or 64 hex characters");
  return real(bytesToHex(Uint8Array.from(bytes)));
}
function coordinate(p) {
  return `${p.kind}:${p.pubkey}:${p.identifier}`;
}
var COORD = /^(\d+):([0-9a-f]{64}):(.*)$/s;
function parseCoordinate(s) {
  const m = COORD.exec(s);
  return m ? { kind: Number(m[1]), pubkey: m[2], identifier: m[3] } : null;
}

// packages/core/dist/destination.js
var import_tldts = __toESM(require_cjs(), 1);
var LOCAL_HOSTS = /* @__PURE__ */ new Set(["localhost", "127.0.0.1", "[::1]"]);
function checkDestination(input, opts = {}) {
  const warnings = [];
  const fail = (code, message) => ({
    ok: false,
    error: { code, path: "destination", message },
    warnings
  });
  if (typeof input !== "string" || input.trim() === "")
    return fail("destination_missing", "No destination given.");
  const raw = input.trim();
  if (raw.length > LIMITS.maxUrlLength)
    return fail("url_too_long", "The destination URL is too long.");
  let u;
  try {
    u = new URL(raw);
  } catch {
    return fail("url_invalid", "The destination is not a valid URL.");
  }
  const local = LOCAL_HOSTS.has(u.hostname) || u.hostname.endsWith(".localhost");
  if (u.protocol !== "https:" && !(opts.allowLocalhost && local && u.protocol === "http:")) {
    return fail("url_not_https", `Only https destinations are allowed (got ${u.protocol.replace(":", "")}).`);
  }
  if (u.username || u.password)
    return fail("url_has_credentials", "Destinations must not contain a username or password.");
  const host = (0, import_tldts.parse)(u.hostname, { allowPrivateDomains: true });
  const hostname = u.hostname;
  let registrableDomain = host.isIp ? null : host.domain;
  if (host.isIp)
    warnings.push({ code: "ip_address_host", path: "destination", message: "The destination is a raw IP address." });
  else if (!host.isIcann && !host.isPrivate && !local) {
    warnings.push({ code: "unknown_suffix", path: "destination", message: `"${host.publicSuffix ?? hostname}" is not a known public suffix.` });
  }
  if (local)
    registrableDomain = hostname;
  if (hostname.split(".").some((label) => label.startsWith("xn--"))) {
    warnings.push({
      code: "punycode_hostname",
      path: "destination",
      message: "The hostname uses non-Latin characters (shown in raw form). Check it is the site you expect."
    });
  }
  if (u.port)
    warnings.push({ code: "non_default_port", path: "destination", message: `The destination uses port ${u.port}.` });
  const hostPrefix = registrableDomain && hostname !== registrableDomain ? hostname.slice(0, hostname.length - registrableDomain.length) : "";
  return {
    ok: true,
    value: { url: u.href, origin: u.origin, hostname, registrableDomain, hostPrefix },
    warnings
  };
}
function isHttpsUrl(v) {
  if (typeof v !== "string" || v.length > LIMITS.maxUrlLength)
    return false;
  try {
    return new URL(v).protocol === "https:";
  } catch {
    return false;
  }
}
function isWssUrl(v) {
  if (typeof v !== "string")
    return false;
  try {
    return new URL(v).protocol === "wss:";
  } catch {
    return false;
  }
}
function normalizeUrl(v) {
  try {
    return new URL(v).href;
  } catch {
    return null;
  }
}

// packages/core/dist/receipt.js
var RECEIPT_ISSUERS = Object.freeze([
  Object.freeze({ name: "BitUnlock", service: "https://api.bitunlock.network", pubkey: "66be61cf5b8d286391f7b1a72ffa7c799ec2dc49eff0830c40df1cc964e6787d" })
]);
function cleanListing(input) {
  if (typeof input !== "string" || input.length > 400)
    return "";
  return /^30078:[0-9a-f]{64}:[^:\r\n][^\r\n]{0,255}$/.test(input) ? input : "";
}
function cleanThingSold(input) {
  if (typeof input !== "string" || input.length > 400)
    return "";
  return /^3[0-9]{4}:[0-9a-f]{64}:[^:\r\n][^\r\n]{0,255}$/.test(input) ? input : "";
}
function listingSeller(listing) {
  return cleanListing(listing).slice(6, 70);
}

// packages/core/dist/shares.js
var SHARE_TAG = "nswp:share";
var SHARE_CLIENT = "client";
var SHARE_PLACE = "place";
var SHARE_WORDS = { platform: "platform", maker: "maker", shop: "shop" };
var PLATFORM_TAG = "nswp:platform";
var SHARE_LIMITS = { most: 4, whole: 1e4, least: 10, label: 32 };
function cleanShareLabel(input) {
  if (typeof input !== "string")
    return "";
  const text2 = input.trim();
  if (!text2 || text2.length > SHARE_LIMITS.label || /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff]/.test(text2))
    return "";
  return text2;
}
function readPlatforms(tags) {
  if (!Array.isArray(tags))
    return [];
  const out = [];
  for (const t of tags)
    if (Array.isArray(t) && t.length === 2 && t[0] === PLATFORM_TAG && isHex64(t[1]) && !out.includes(t[1]))
      out.push(t[1]);
  return out;
}
function readShares(tags, seller) {
  const no2 = (why) => ({ ok: false, why });
  if (!Array.isArray(tags))
    return no2("not-a-share");
  const mine = tags.filter((t) => Array.isArray(t) && t[0] === SHARE_TAG);
  if (mine.length === 0)
    return { ok: true, shares: [] };
  if (!isHex64(seller))
    return no2("no-seller");
  if (mine.length > SHARE_LIMITS.most)
    return no2("too-many");
  const shares = [];
  for (const t of mine) {
    const [, to, parts2, label] = t;
    if (t.length < 3 || t.length > 4)
      return no2("not-a-share");
    if (to !== SHARE_CLIENT && to !== SHARE_PLACE && !isHex64(to))
      return no2("not-a-share");
    if (typeof parts2 !== "string" || !/^[1-9][0-9]{0,4}$/.test(parts2) || Number(parts2) > SHARE_LIMITS.whole)
      return no2("not-a-share");
    const word = label === void 0 ? to === SHARE_CLIENT ? "client" : to === SHARE_PLACE ? "place" : to === seller ? "seller" : "share" : cleanShareLabel(label);
    if (!word)
      return no2("not-a-share");
    if (shares.some((s) => s.to === to))
      return no2("twice");
    shares.push({ to, parts: Number(parts2), label: word });
  }
  if (!shares.some((s) => s.to === seller))
    return no2("no-seller");
  if (shares.reduce((sum, s) => sum + s.parts, 0) !== SHARE_LIMITS.whole)
    return no2("not-whole");
  return { ok: true, shares };
}
function splitPrice(price, shares, seller, o = {}) {
  const no2 = (why) => ({ ok: false, why });
  const charge = o.charge ?? 0;
  if (typeof price !== "number" || !Number.isSafeInteger(price) || price < 1 || !Number.isSafeInteger(price * SHARE_LIMITS.whole))
    return no2("not-a-price");
  if (!Number.isSafeInteger(charge) || charge < 0)
    return no2("not-a-price");
  if (!isHex64(seller))
    return no2("no-seller");
  if (shares.length > 0 && !shares.some((s) => s.to === seller))
    return no2("no-seller");
  if (o.author !== void 0 && !isHex64(o.author))
    return no2("no-author");
  const author = o.author ?? seller;
  if (author !== seller && !shares.some((s) => s.to === author))
    return no2("no-author");
  const client = isHex64(o.client) && o.client !== seller && o.client !== author ? o.client : null;
  const place = isHex64(o.place) && o.place !== seller && o.place !== author && o.place !== o.buyer ? o.place : null;
  const paid = /* @__PURE__ */ new Map();
  for (const s of shares) {
    if (s.to === author)
      continue;
    const to = s.to === SHARE_CLIENT ? client : s.to === SHARE_PLACE ? place : s.to;
    if (!to)
      continue;
    const sats = Math.floor(price * s.parts / SHARE_LIMITS.whole);
    const had = paid.get(to);
    paid.set(to, had ? { sats: had.sats + sats, label: had.label } : { sats, label: s.label });
  }
  const given = [...paid.values()].reduce((sum, p) => sum + p.sats, 0);
  const left = price - given - (author === seller ? charge : 0);
  const authorLabel = shares.find((s) => s.to === author)?.label ?? "seller";
  if (author !== seller) {
    const own2 = paid.get(seller) ?? { sats: 0, label: "seller" };
    paid.set(seller, { sats: own2.sats - charge, label: own2.label });
    paid.set(author, { sats: left, label: authorLabel });
  }
  const parts2 = [...paid].filter(([to]) => to !== seller).map(([to, p]) => ({ to, sats: p.sats, label: p.label, seller: false }));
  parts2.sort((a, b) => a.sats - b.sats || (a.to < b.to ? -1 : 1));
  const sellerPart = author === seller ? { sats: left, label: authorLabel } : paid.get(seller);
  parts2.push({ to: seller, sats: sellerPart.sats, label: sellerPart.label, seller: true });
  if (parts2.some((p) => p.sats < SHARE_LIMITS.least))
    return no2("too-small");
  return { ok: true, parts: parts2 };
}

// packages/core/dist/listing.js
var ACCESS_MOST = 8;
var DELIVERY = "seller-unlock-service-v1";
var NAME_MOST = 80;
var only = (tags, name) => {
  const found = tags.filter((t) => t[0] === name);
  return found.length === 1 ? found[0] : null;
};
function cleanListingName(input) {
  if (typeof input !== "string")
    return "";
  const seen = Array.from(input.normalize("NFC")).filter((ch) => {
    const c = ch.codePointAt(0);
    return c >= 32 && !(c >= 127 && c <= 159) && !(c >= 8203 && c <= 8207) && !(c >= 8232 && c <= 8239) && !(c >= 8288 && c <= 8303) && c !== 65279;
  });
  return Array.from(seen.join("").trim()).slice(0, NAME_MOST).join("").trim();
}
function readThingForSale(event, coordinate2, o = {}) {
  const no2 = (why) => ({ ok: false, why });
  const wanted = cleanThingSold(coordinate2);
  const e = event;
  if (!wanted || !e || typeof e !== "object" || typeof e.content !== "string" || e.content.length > 64e3)
    return no2("not-a-listing");
  if (!Array.isArray(e.tags) || !e.tags.every((t) => Array.isArray(t) && t.every((x) => typeof x === "string")))
    return no2("not-a-listing");
  const [kind, maker, d] = [Number(wanted.slice(0, 5)), wanted.slice(6, 70), wanted.slice(71)];
  if (e.kind !== kind)
    return no2("not-a-listing");
  if (e.pubkey !== maker)
    return no2("other-seller");
  let signed = false;
  try {
    signed = verifyEvent({ ...e, tags: e.tags.map((t) => [...t]) });
  } catch {
    signed = false;
  }
  if (!signed)
    return no2("not-signed");
  if (only(e.tags, "d")?.[1] !== d)
    return no2("other-listing");
  if (only(e.tags, "br:status")?.[1] !== "active" || only(e.tags, "br:delivery")?.[1] !== DELIVERY)
    return no2("not-for-sale");
  const price = only(e.tags, "price");
  if (!price || price[2] !== "SAT" || !/^[1-9][0-9]{0,11}$/.test(price[1] ?? ""))
    return no2("not-a-listing");
  const terms = e.tags.filter((t) => t[0] === "nswp:term");
  if (terms.length > 1 || terms.length === 1 && (terms[0].length !== 2 || !/^[1-9][0-9]{0,9}$/.test(terms[0][1] ?? "")))
    return no2("not-a-listing");
  const issuer = (o.issuers ?? RECEIPT_ISSUERS).find((i) => i.service === only(e.tags, "br:unlock-service")?.[1] && i.pubkey === only(e.tags, "br:unlock-service-pubkey")?.[1]);
  if (!issuer)
    return no2("unknown-service");
  const platforms = readPlatforms(e.tags);
  const platform = o.platform !== void 0 ? platforms.includes(o.platform) ? o.platform : "" : platforms[0] ?? "";
  if (!platform)
    return no2("no-platform");
  const shares = readShares(e.tags, platform);
  if (!shares.ok || !shares.shares.some((x) => x.to === maker))
    return no2("shares");
  let words = {};
  try {
    const parsed = JSON.parse(e.content || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed))
      words = parsed;
  } catch {
    words = {};
  }
  const name = cleanListingName(only(e.tags, "title")?.[1]) || cleanListingName(words.title) || cleanListingName(words.name) || cleanListingName(d);
  return { ok: true, thing: { coordinate: wanted, maker, platform, platforms, name, sats: Number(price[1]), term: terms.length ? Number(terms[0][1]) : null, shares: shares.shares, issuer, eventId: typeof e.id === "string" ? e.id : "" } };
}

// packages/core/dist/layout.js
var HOME_LAYOUT_KIND = 37302;
var ITEM_KIND = 37303;
var ROOM_TEMPLATES = ["hall", "open"];
var BUILTIN_ITEMS = ["frame", "portal", "note", "plant", "lamp", "bench", "table", "plinth"];
var LAYOUT_ACCESS = ["open", "invite", "list", "follows", "ticket"];
var LAYOUT_LIMITS = {
  placements: 64,
  publishedItems: 16,
  /** Furthest a placement may be from the home's origin, in metres. */
  reach: 50,
  noteChars: 280,
  /** A picture in a frame (spec §10.1). */
  pictureBytes: 1024 * 1024
};
var DEFAULT_ROOM = { template: "hall", color: "#101217", accent: "#3fc584" };
var HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
var num2 = (n) => String(Math.round(n * 1e3) / 1e3);
function buildLayoutEvent(l) {
  const room = { ...DEFAULT_ROOM, ...l.room };
  const tags = [["d", l.d]];
  if (l.title)
    tags.push(["title", l.title]);
  tags.push(["room", room.template, room.color, room.accent]);
  for (const item of l.items ?? []) {
    tags.push(["item", item.type, item.position.map(num2).join(" "), num2(item.rotation ?? 0), ...item.args ?? []]);
  }
  if (l.access)
    tags.push(["access", l.access]);
  if (l.contentWarning !== void 0)
    tags.push(["content-warning", l.contentWarning]);
  tags.push(["alt", `Home layout${l.title ? `: ${l.title}` : ""}`]);
  return { kind: HOME_LAYOUT_KIND, created_at: l.createdAt ?? Math.floor(Date.now() / 1e3), tags, content: "" };
}
function parsePosition(text2) {
  const parts2 = (text2 ?? "").trim().split(/\s+/).map(Number);
  if (parts2.length !== 3 || parts2.some((n) => !Number.isFinite(n) || Math.abs(n) > LAYOUT_LIMITS.reach))
    return null;
  return parts2;
}
function portalTarget(arg) {
  if (!arg)
    return null;
  const c = parseCoordinate(arg);
  if (c)
    return c.kind === WORLD_KIND ? { coordinate: arg, pubkey: c.pubkey, d: c.identifier } : null;
  const chk = checkDestination(arg);
  return chk.ok ? { url: chk.value.url } : null;
}
function parseLayoutEvent(input) {
  const c = new Collector();
  if (!isPlainObject(input) || !Array.isArray(input.tags)) {
    c.error("invalid_event", "", "A layout must be an event object with tags.");
    return c.result(void 0);
  }
  if (input.kind !== HOME_LAYOUT_KIND)
    c.error("wrong_kind", "kind", `A layout is kind ${HOME_LAYOUT_KIND}.`);
  const tags = input.tags.filter((t) => Array.isArray(t) && t.every((v) => typeof v === "string"));
  const event = { tags };
  const d = getTagValue(event, "d");
  if (!d)
    c.error("missing_tag", "tags.d", "A layout needs a `d` tag naming the place.");
  if (c.errors.length > 0)
    return c.result(void 0);
  const room = { ...DEFAULT_ROOM };
  const roomTag = tags.find((t) => t[0] === "room");
  if (roomTag) {
    if (ROOM_TEMPLATES.includes(roomTag[1] ?? ""))
      room.template = roomTag[1];
    else
      c.warn("unknown_value", "tags.room", `Unknown room template "${roomTag[1] ?? ""}"; using "${room.template}".`);
    if (roomTag[2] && HEX_COLOR.test(roomTag[2]))
      room.color = roomTag[2];
    if (roomTag[3] && HEX_COLOR.test(roomTag[3]))
      room.accent = roomTag[3];
  }
  const items = [];
  const published = /* @__PURE__ */ new Set();
  tags.filter((t) => t[0] === "item").forEach((t, i) => {
    const path = `tags.item[${i}]`;
    if (items.length >= LAYOUT_LIMITS.placements) {
      if (items.length === LAYOUT_LIMITS.placements && i === LAYOUT_LIMITS.placements)
        c.warn("too_many_items", path, `A layout holds at most ${LAYOUT_LIMITS.placements} placements; the rest were dropped.`);
      return;
    }
    const type = t[1] ?? "";
    const position = parsePosition(t[2]);
    const rotation = Number(t[3] ?? "0");
    if (!position || !Number.isFinite(rotation)) {
      c.warn("item_position_invalid", path, "A placement needs a position in metres (`x y z`) and a rotation in degrees; it was dropped.");
      return;
    }
    const args = t.slice(4);
    const coordinate2 = parseCoordinate(type);
    if (coordinate2) {
      if (coordinate2.kind !== ITEM_KIND) {
        c.warn("item_unknown", path, "A placement can name only an item definition; it was dropped.");
        return;
      }
      if (!published.has(type) && published.size >= LAYOUT_LIMITS.publishedItems) {
        c.warn("too_many_items", path, `A layout uses at most ${LAYOUT_LIMITS.publishedItems} different published items; this one was dropped.`);
        return;
      }
      published.add(type);
      items.push({ source: "published", type, position, rotation, args });
      return;
    }
    if (!BUILTIN_ITEMS.includes(type)) {
      c.warn("item_unknown", path, `"${type}" isn't in the built-in catalogue; it was dropped.`);
      return;
    }
    if (type === "frame" && !(checkDestination(args[0] ?? "").ok && isHex64(args[1]))) {
      c.warn("item_args_invalid", path, "A frame needs an https picture address and its SHA-256; it was dropped.");
      return;
    }
    if (type === "portal" && !portalTarget(args[0])) {
      c.warn("item_args_invalid", path, "A portal needs a world's coordinate or an https address; it was dropped.");
      return;
    }
    if (type === "note") {
      if (!args[0]) {
        c.warn("item_args_invalid", path, "A note needs some text; it was dropped.");
        return;
      }
      if (args[0].length > LAYOUT_LIMITS.noteChars)
        args[0] = `${args[0].slice(0, LAYOUT_LIMITS.noteChars - 1)}\u2026`;
    }
    items.push({ source: "builtin", type, position, rotation, args });
  });
  const access = getTagValue(event, "access");
  if (access !== void 0 && !LAYOUT_ACCESS.includes(access))
    c.warn("unknown_value", "tags.access", `Unknown access rule "${access}".`);
  const warning = tags.find((t) => t[0] === "content-warning");
  const layout = {
    d,
    room,
    items,
    createdAt: typeof input.created_at === "number" ? input.created_at : 0
  };
  const title = getTagValue(event, "title");
  if (title)
    layout.title = title;
  if (access !== void 0 && LAYOUT_ACCESS.includes(access))
    layout.access = access;
  if (warning)
    layout.contentWarning = warning[1] ?? "";
  if (isHex64(input.pubkey))
    layout.pubkey = input.pubkey;
  return c.result(layout);
}

// packages/core/dist/chat.js
var UNSEEN = [
  [0, 31],
  [127, 159],
  [8203, 8204],
  // 0x200d joins the parts of one emoji, and stays.
  [8206, 8207],
  [8232, 8239],
  [8288, 8303],
  [65279, 65279],
  [65529, 65531]
];
var unseen = (code) => UNSEEN.some(([from, to]) => code >= from && code <= to);
function cleanLine(text2, chars) {
  if (typeof text2 !== "string")
    return "";
  let out = "";
  for (const ch of text2.slice(0, chars * 8).normalize("NFC"))
    out += unseen(ch.codePointAt(0)) ? " " : ch;
  out = out.replace(/\s+/g, " ").trim();
  return [...out].slice(0, chars).join("").trim();
}

// packages/core/dist/rating.js
var SITE_MARKS = ["nswp:world", "bitlogin:site"];

// packages/core/dist/bag.js
var NAME = /^[a-z0-9][a-z0-9-]{0,63}$/;
function itemCoordinate(input) {
  if (typeof input !== "string" || input.length > 200)
    return "";
  const [kind, maker, ...rest] = input.split(":");
  const d = rest.join(":");
  return kind === String(ITEM_KIND) && isHex64(maker) && NAME.test(d) ? `${ITEM_KIND}:${maker}:${d}` : "";
}
var ITEMS_OFFERED_MOST = 60;
function offeredItem(input) {
  if (typeof input !== "string")
    return "";
  const item = itemCoordinate(input);
  if (item)
    return item;
  if (!input.startsWith("naddr1") || input.length > 1e3)
    return "";
  try {
    const a = decodeNaddr(input);
    return a.kind === ITEM_KIND && itemCoordinate(`${a.kind}:${a.pubkey}:${a.identifier}`) ? input : "";
  } catch {
    return "";
  }
}
function offeredCoordinate(entry) {
  const item = itemCoordinate(entry);
  if (item)
    return item;
  try {
    const a = decodeNaddr(entry);
    return itemCoordinate(`${a.kind}:${a.pubkey}:${a.identifier}`);
  } catch {
    return "";
  }
}
function itemsOffered(manifest) {
  const list = manifest && typeof manifest === "object" ? manifest.items_offered ?? manifest.itemsOffered : void 0;
  if (!Array.isArray(list))
    return [];
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const entry of list.slice(0, ITEMS_OFFERED_MOST)) {
    const e = offeredItem(entry);
    const c = e ? offeredCoordinate(e) : "";
    if (!c || seen.has(c))
      continue;
    seen.add(c);
    out.push(e);
  }
  return out;
}

// packages/core/dist/item-lists.js
var ITEMS_LISTED_MOST = 64;
var entryOf = (input) => {
  if (typeof input !== "string")
    return "";
  if (/^[0-9a-f]{64}$/.test(input))
    return input;
  if (!/^37303:[0-9a-f]{64}:/.test(input))
    return "";
  const item = itemCoordinate(input);
  return item && item === input ? item : "";
};
function cleanItemLists(world) {
  const lists = {};
  let skipped = 0;
  let over = 0;
  const said2 = world && typeof world === "object" ? world : {};
  for (const key of ["items_only", "items_refused"]) {
    if (said2[key] === void 0)
      continue;
    const raw = Array.isArray(said2[key]) ? said2[key] : [];
    if (!Array.isArray(said2[key]))
      skipped++;
    over += Math.max(0, raw.length - ITEMS_LISTED_MOST);
    const out = [];
    for (const entry of raw.slice(0, ITEMS_LISTED_MOST)) {
      const e = entryOf(entry);
      if (!e)
        skipped++;
      else if (!out.includes(e))
        out.push(e);
    }
    lists[key] = out;
  }
  return { lists, skipped, over };
}
function itemAllowed(world, item) {
  const said2 = world && typeof world === "object" ? world : {};
  if (cleanItemsRule(said2.items) === "none")
    return false;
  const coordinate2 = typeof item === "string" ? itemCoordinate(item) : item && isHex64(item.maker) ? itemCoordinate(`${ITEM_KIND}:${item.maker}:${item.d}`) : "";
  if (!coordinate2)
    return false;
  const maker = coordinate2.split(":")[1];
  const { lists } = cleanItemLists(world);
  const names = (list) => list.includes(coordinate2) || list.includes(maker);
  if (lists.items_refused && names(lists.items_refused))
    return false;
  if (lists.items_only && !names(lists.items_only))
    return false;
  return true;
}
function itemListsIssue(input) {
  const said2 = input ?? {};
  for (const key of ["items_only", "items_refused"]) {
    const list = said2[key];
    if (list === void 0)
      continue;
    if (!Array.isArray(list))
      return `"${key}" must be a list of items' coordinates (37303:<maker>:<name>) and makers' keys (64 lowercase hex).`;
    if (list.length > ITEMS_LISTED_MOST)
      return `"${key}" names ${list.length}; a world's list of items may name at most ${ITEMS_LISTED_MOST}. A maker's key names all of their items at once.`;
  }
  const { skipped } = cleanItemLists(said2);
  if (skipped)
    return `${skipped} entr${skipped === 1 ? "y" : "ies"} in "items_only" or "items_refused" ${skipped === 1 ? "isn't" : "aren't"} an item's coordinate (37303:<maker>:<name>) or a maker's key (64 lowercase hex).`;
  const refused = itemsOffered(said2).filter((entry) => !itemAllowed(said2, offeredCoordinate(entry)));
  if (refused.length)
    return `it offers ${refused.join(", ")} in "items_offered", which its own "items" rule or lists refuse. A world can't offer what it refuses.`;
  return null;
}

// packages/core/dist/stock.js
var STOCK_TAG = "stock";
var entryOf2 = (input) => {
  if (typeof input !== "string")
    return "";
  if (/^[0-9a-f]{64}$/.test(input))
    return input;
  const m = /^(3[0-9]{4}):([0-9a-f]{64}):([^\s:]{1,200})$/.exec(input);
  return m ? input : "";
};
function cleanStock(world) {
  const said2 = world && typeof world === "object" ? world.stock : void 0;
  if (said2 === void 0)
    return { skipped: 0, over: 0 };
  const list = Array.isArray(said2) ? said2 : [];
  const stock = [];
  let skipped = 0;
  for (const e of list.slice(0, ITEMS_LISTED_MOST)) {
    const entry = entryOf2(e);
    if (!entry)
      skipped++;
    else if (!stock.includes(entry))
      stock.push(entry);
  }
  return { stock, skipped, over: Math.max(0, list.length - ITEMS_LISTED_MOST) };
}
function stockIssue(input) {
  const said2 = input ?? {};
  if (said2.stock === void 0)
    return null;
  if (!Array.isArray(said2.stock))
    return `"stock" must be a list of things' coordinates (<kind>:<maker>:<name>) and makers' keys (64 lowercase hex).`;
  if (said2.stock.length > ITEMS_LISTED_MOST)
    return `"stock" names ${said2.stock.length}; a world may stock at most ${ITEMS_LISTED_MOST}. A maker's key names everything they sell at once.`;
  const { stock = [], skipped } = cleanStock(said2);
  if (skipped)
    return `${skipped} entr${skipped === 1 ? "y" : "ies"} in "stock" ${skipped === 1 ? "isn't" : "aren't"} a thing's coordinate (<kind>:<maker>:<name>) or a maker's key (64 lowercase hex).`;
  if (cleanItemsRule(said2.items) === "none" && stock.some((e) => e.startsWith(`${ITEM_KIND}:`)))
    return `it stocks items, and its "items" rule is "none". A world can't stock what it refuses.`;
  const refused = stock.filter((e) => e.startsWith(`${ITEM_KIND}:`) && !itemAllowed(said2, e));
  if (refused.length)
    return `it stocks ${refused.join(", ")}, which its own "items" rule or lists refuse. A world can't stock what it refuses.`;
  return null;
}

// packages/core/dist/glb.js
function tintSlot(name) {
  return typeof name === "string" ? /^tint[:_]([a-z][a-z0-9-]{0,23})$/.exec(name)?.[1] ?? "" : "";
}
var MODEL_BUDGET = {
  /** The most a model file may weigh, in bytes. */
  bytes: 2e6,
  /** The most triangles, meshes and materials a model may have. */
  triangles: 2e4,
  meshes: 40,
  materials: 16,
  /** The longest side of any picture a model's surfaces may use, in pixels. */
  texture: 1024
};
var MODEL_CLIPS = 40;
var glbU32 = (b, at) => (b[at] | b[at + 1] << 8 | b[at + 2] << 16 | b[at + 3] << 24) >>> 0;
function pictureSize(b) {
  if (b.length >= 24 && b[0] === 137 && b[1] === 80 && b[2] === 78 && b[3] === 71) {
    const be = (at) => (b[at] << 24 | b[at + 1] << 16 | b[at + 2] << 8 | b[at + 3]) >>> 0;
    return be(12) === 1229472850 ? [be(16), be(20)] : null;
  }
  if (b.length >= 4 && b[0] === 255 && b[1] === 216) {
    for (let at = 2; at + 9 <= b.length; ) {
      if (b[at] !== 255)
        return null;
      const marker = b[at + 1];
      if (marker === 255) {
        at++;
        continue;
      }
      if (marker === 1 || marker >= 208 && marker <= 215) {
        at += 2;
        continue;
      }
      if (marker >= 216 && marker <= 218)
        return null;
      const length = b[at + 2] << 8 | b[at + 3];
      if (marker >= 192 && marker <= 207 && marker !== 196 && marker !== 200 && marker !== 204)
        return [b[at + 7] << 8 | b[at + 8], b[at + 5] << 8 | b[at + 6]];
      if (length < 2)
        return null;
      at += 2 + length;
    }
    return null;
  }
  if (b.length >= 30 && b[0] === 82 && b[1] === 73 && b[2] === 70 && b[3] === 70 && b[8] === 87 && b[9] === 69 && b[10] === 66 && b[11] === 80) {
    const kind = String.fromCharCode(b[12], b[13], b[14], b[15]);
    if (kind === "VP8X")
      return [1 + (b[24] | b[25] << 8 | b[26] << 16), 1 + (b[27] | b[28] << 8 | b[29] << 16)];
    if (kind === "VP8 ")
      return [(b[26] | b[27] << 8) & 16383, (b[28] | b[29] << 8) & 16383];
    if (kind === "VP8L")
      return [1 + ((b[22] & 63) << 8 | b[21]), 1 + ((b[24] & 15) << 10 | b[23] << 2 | (b[22] & 192) >> 6)];
  }
  return null;
}
function measureGlb(bytes) {
  const read = readGlb(bytes);
  if (!read.ok)
    return null;
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + glbU32(bytes, 12))));
  const list = (name) => Array.isArray(json[name]) ? json[name] : [];
  const nodes = list("nodes");
  const meshes = list("meshes");
  const accessors = list("accessors");
  const one = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const times = (a, b) => {
    const o = new Array(16).fill(0);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++)
        for (let k = 0; k < 4; k++)
          o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
    return o;
  };
  const own2 = (n) => {
    if (Array.isArray(n.matrix) && n.matrix.length === 16)
      return n.matrix;
    const [x, y, z, w] = Array.isArray(n.rotation) && n.rotation.length === 4 ? n.rotation : [0, 0, 0, 1];
    const [sx, sy, sz] = Array.isArray(n.scale) && n.scale.length === 3 ? n.scale : [1, 1, 1];
    const [tx, ty, tz] = Array.isArray(n.translation) && n.translation.length === 3 ? n.translation : [0, 0, 0];
    return [
      (1 - 2 * (y * y + z * z)) * sx,
      2 * (x * y + z * w) * sx,
      2 * (x * z - y * w) * sx,
      0,
      2 * (x * y - z * w) * sy,
      (1 - 2 * (x * x + z * z)) * sy,
      2 * (y * z + x * w) * sy,
      0,
      2 * (x * z + y * w) * sz,
      2 * (y * z - x * w) * sz,
      (1 - 2 * (x * x + y * y)) * sz,
      0,
      tx,
      ty,
      tz,
      1
    ];
  };
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  const walk = (index, above, depth) => {
    const node = nodes[index];
    if (!node || depth > 32)
      return;
    const here = times(above, own2(node));
    const mesh = typeof node.mesh === "number" ? meshes[node.mesh] : void 0;
    for (const p of Array.isArray(mesh?.primitives) ? mesh.primitives : []) {
      const a = accessors[p.attributes?.POSITION ?? -1];
      const [min, max] = [a?.min, a?.max];
      if (!Array.isArray(min) || !Array.isArray(max) || min.length !== 3 || max.length !== 3)
        continue;
      for (let corner = 0; corner < 8; corner++) {
        const c = [corner & 1 ? max[0] : min[0], corner & 2 ? max[1] : min[1], corner & 4 ? max[2] : min[2]];
        for (let i = 0; i < 3; i++) {
          const v = here[i] * c[0] + here[4 + i] * c[1] + here[8 + i] * c[2] + here[12 + i];
          lo[i] = Math.min(lo[i], v);
          hi[i] = Math.max(hi[i], v);
        }
      }
    }
    for (const child of Array.isArray(node.children) ? node.children : [])
      walk(child, here, depth + 1);
  };
  const scenes = list("scenes");
  const roots = scenes[typeof json.scene === "number" ? json.scene : 0]?.nodes ?? nodes.map((_, i) => i);
  for (const root of roots)
    walk(root, one, 0);
  if (!lo.every(Number.isFinite) || !hi.every(Number.isFinite))
    return null;
  const mm = (x) => Math.max(1e-3, Math.round(x * 1e3) / 1e3);
  const hex = (c) => Math.round(Math.min(1, Math.max(0, c <= 31308e-7 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)) * 255).toString(16).padStart(2, "0");
  const tints = [];
  for (const m of list("materials")) {
    const slot = tintSlot(m.name);
    const base = m.pbrMetallicRoughness?.baseColorFactor;
    const [r, g, b] = Array.isArray(base) && base.length >= 3 ? base : [1, 1, 1];
    if (slot && !tints.some((t) => t.slot === slot))
      tints.push({ slot, color: `#${hex(r)}${hex(g)}${hex(b)}` });
  }
  return { size: [mm(hi[0] - lo[0]), mm(hi[1] - lo[1]), mm(hi[2] - lo[2])], tints: tints.slice(0, 4), count: read.count };
}
function readGlb(bytes, budget = MODEL_BUDGET) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 20 || glbU32(bytes, 0) !== 1179937895 || glbU32(bytes, 4) !== 2)
    return { ok: false, why: "not-glb" };
  if (bytes.length > budget.bytes)
    return { ok: false, why: "too-big" };
  const total = glbU32(bytes, 8);
  const jsonLength = glbU32(bytes, 12);
  if (total > bytes.length || glbU32(bytes, 16) !== 1313821514 || 20 + jsonLength > bytes.length)
    return { ok: false, why: "not-glb" };
  let json;
  try {
    json = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(20, 20 + jsonLength)));
  } catch {
    return { ok: false, why: "unreadable" };
  }
  if (!json || typeof json !== "object")
    return { ok: false, why: "unreadable" };
  const binAt = 20 + jsonLength;
  const bin = binAt + 8 <= bytes.length && glbU32(bytes, binAt + 4) === 5130562 ? bytes.subarray(binAt + 8, Math.min(bytes.length, binAt + 8 + glbU32(bytes, binAt))) : new Uint8Array(0);
  const list = (name) => Array.isArray(json[name]) ? json[name].filter((x) => !!x && typeof x === "object") : [];
  if (list("buffers").some((b) => b.uri !== void 0) || list("images").some((i) => i.uri !== void 0))
    return { ok: false, why: "outside" };
  if (Array.isArray(json.extensionsRequired) && json.extensionsRequired.some((x) => !budget.extensions?.includes(x)))
    return { ok: false, why: "needs-more" };
  const accessors = list("accessors");
  const views = list("bufferViews");
  const meshes = list("meshes");
  let triangles = 0;
  let parts2 = 0;
  let morphs = 0;
  for (const mesh of meshes) {
    for (const p of Array.isArray(mesh.primitives) ? mesh.primitives : []) {
      parts2++;
      if (Array.isArray(p.targets))
        morphs = Math.max(morphs, p.targets.length);
      const mode = typeof p.mode === "number" ? p.mode : 4;
      const from = typeof p.indices === "number" ? p.indices : p.attributes?.POSITION;
      const count2 = typeof from === "number" && typeof accessors[from]?.count === "number" ? accessors[from].count : 0;
      triangles += mode === 4 ? Math.floor(count2 / 3) : mode === 5 || mode === 6 ? Math.max(0, count2 - 2) : Math.ceil(count2 / 3);
    }
  }
  let texture = 0;
  for (const image of list("images")) {
    const view = typeof image.bufferView === "number" ? views[image.bufferView] : void 0;
    const at = typeof view?.byteOffset === "number" ? view.byteOffset : 0;
    const length = typeof view?.byteLength === "number" ? view.byteLength : 0;
    const size = view && at + length <= bin.length ? pictureSize(bin.subarray(at, at + length)) : null;
    if (!size)
      return { ok: false, why: "needs-more" };
    texture = Math.max(texture, size[0], size[1]);
  }
  const materials = list("materials");
  const joints = /* @__PURE__ */ new Set();
  for (const skin of list("skins"))
    for (const j of Array.isArray(skin.joints) ? skin.joints : [])
      if (typeof j === "number")
        joints.add(j);
  const count = {
    triangles,
    // What a renderer makes a mesh of is each part of each mesh.
    meshes: parts2,
    materials: materials.length,
    texture,
    animations: list("animations").map((a) => typeof a.name === "string" ? a.name : "").filter(Boolean).slice(0, MODEL_CLIPS),
    materialNames: materials.map((m) => typeof m.name === "string" ? m.name : ""),
    joints: joints.size,
    morphs
  };
  const within3 = parts2 > 0 && parts2 <= budget.meshes && triangles <= budget.triangles && count.materials <= budget.materials && texture <= budget.texture && count.joints <= (budget.joints ?? Infinity) && morphs <= (budget.morphs ?? Infinity);
  return within3 ? { ok: true, count } : { ok: false, why: "over-budget" };
}

// packages/core/dist/world-media.js
var LOGO_TYPES = ["png", "webp", "glb"];
var MEDIA_TYPES = ["webp", "jpeg", "png", "mp4", "webm"];
var MEDIA_VIDEO_TYPES = ["mp4", "webm"];
var WORLD_FILE_LIMITS = {
  /** A 2D logo, transparency allowed. */
  logo: { long: 1024, short: 512, bytes: 256 * 1024 },
  /** A picture of the world. */
  picture: { long: 1920, short: 1080, bytes: 1024 * 1024 },
  /** A clip of the world: 1080p, checked whole before it plays. */
  video: { long: 1920, short: 1080, bytes: 30 * 1024 * 1024 }
};
var LOGO_MODEL_BUDGET = { ...MODEL_BUDGET, bytes: 1e6 };
var WORLD_MEDIA_MOST = 12;
var MEDIA_ALT_MOST = 300;
var sizeOf = (said2) => {
  const m = said2 ? /^(\d{1,5})x(\d{1,5})$/.exec(said2) : null;
  return m ? [Number(m[1]), Number(m[2])] : null;
};
var within = (w, h, max) => w > 0 && h > 0 && Math.max(w, h) <= max.long && Math.min(w, h) <= max.short;
function readLogos(c, tags) {
  const out = {};
  for (const t of getTags({ tags }, "logo")) {
    const [, url, type, hash, dims] = t;
    const drop = (code, message) => c.warn(code, "tags.logo", `${message} The logo is left out, and the world's name shown.`);
    if (!url || !isHttpsUrl(url)) {
      drop("url_not_https", "A logo needs an https address.");
      continue;
    }
    if (!type || !LOGO_TYPES.includes(type)) {
      drop("unknown_value", `Unknown logo type "${type ?? ""}": png, webp or glb.`);
      continue;
    }
    if (!isHex64(hash)) {
      drop("logo_hash_missing", "A logo needs the SHA-256 of its file.");
      continue;
    }
    const model = type === "glb";
    if (model ? out.logoModel : out.logo) {
      drop("duplicate_tag", `Only the first ${model ? "3D" : "2D"} logo is used.`);
      continue;
    }
    if (model) {
      out.logoModel = { url, type, sha256: hash };
      continue;
    }
    const size = sizeOf(dims);
    if (!size) {
      drop("logo_dimensions_invalid", "A 2D logo needs its size, like 1024x512.");
      continue;
    }
    if (!within(size[0], size[1], WORLD_FILE_LIMITS.logo)) {
      drop("logo_too_large", `A 2D logo may be at most ${WORLD_FILE_LIMITS.logo.long}x${WORLD_FILE_LIMITS.logo.short}.`);
      continue;
    }
    out.logo = { url, type, sha256: hash, width: size[0], height: size[1] };
  }
  return out;
}
function readMedia(c, tags) {
  const out = [];
  let over = 0;
  for (const t of getTags({ tags }, "media")) {
    const [, url, type, hash, dims, alt] = t;
    const drop = (code, message) => c.warn(code, "tags.media", `${message} It is left out.`);
    if (!url || !isHttpsUrl(url)) {
      drop("url_not_https", "A picture or clip needs an https address.");
      continue;
    }
    if (!type || !MEDIA_TYPES.includes(type)) {
      drop("unknown_value", `Unknown media type "${type ?? ""}": webp, jpeg, png, mp4 or webm.`);
      continue;
    }
    if (!isHex64(hash)) {
      drop("media_hash_missing", "A picture or clip needs the SHA-256 of its file.");
      continue;
    }
    const size = sizeOf(dims);
    if (!size) {
      drop("media_dimensions_invalid", "A picture or clip needs its size, like 1920x1080.");
      continue;
    }
    const max = MEDIA_VIDEO_TYPES.includes(type) ? WORLD_FILE_LIMITS.video : WORLD_FILE_LIMITS.picture;
    if (!within(size[0], size[1], max)) {
      drop("media_too_large", `A ${max === WORLD_FILE_LIMITS.video ? "clip" : "picture"} may be at most ${max.long}x${max.short}.`);
      continue;
    }
    if (out.some((m) => m.sha256 === hash)) {
      drop("duplicate_tag", "The same file twice.");
      continue;
    }
    if (out.length >= WORLD_MEDIA_MOST) {
      over++;
      continue;
    }
    let words = (alt ?? "").replace(/\s+/g, " ").trim();
    if (words.length > MEDIA_ALT_MOST) {
      c.warn("media_alt_too_long", "tags.media", `A picture's words may be at most ${MEDIA_ALT_MOST} characters; the rest is cut.`);
      words = words.slice(0, MEDIA_ALT_MOST);
    }
    out.push({ url, type, sha256: hash, width: size[0], height: size[1], alt: words });
  }
  if (over)
    c.warn("media_too_many", "tags.media", `At most ${WORLD_MEDIA_MOST} pictures and clips are shown; the ${over} after are left out.`);
  return out;
}
function worldMediaTags(w) {
  const tags = [];
  if (w.logo)
    tags.push(["logo", w.logo.url, w.logo.type, w.logo.sha256, `${w.logo.width ?? 0}x${w.logo.height ?? 0}`]);
  if (w.logoModel)
    tags.push(["logo", w.logoModel.url, "glb", w.logoModel.sha256]);
  for (const m of w.media ?? [])
    tags.push(m.alt ? ["media", m.url, m.type, m.sha256, `${m.width}x${m.height}`, m.alt] : ["media", m.url, m.type, m.sha256, `${m.width}x${m.height}`]);
  return tags;
}
function worldMediaIssue(w) {
  const c = new Collector();
  const tags = worldMediaTags(w);
  readLogos(c, tags);
  readMedia(c, tags);
  const said2 = [...c.errors, ...c.warnings].map((i) => i.message);
  if (w.logo && w.logo.type === "glb")
    said2.push("A 3D logo goes in logoModel, not logo.");
  if (w.logoModel && w.logoModel.type !== "glb")
    said2.push("logoModel is a 3D logo, a glb.");
  return said2.length ? said2.join(" ") : null;
}
function checkWorldFileBytes(file, bytes, use) {
  const max = file.type === "glb" ? LOGO_MODEL_BUDGET.bytes : use === "logo" ? WORLD_FILE_LIMITS.logo.bytes : MEDIA_VIDEO_TYPES.includes(file.type) ? WORLD_FILE_LIMITS.video.bytes : WORLD_FILE_LIMITS.picture.bytes;
  if (bytes.length > max)
    return { ok: false, code: "file_too_large", message: `The file is larger than ${max} bytes.` };
  if (bytesToHex(sha256(bytes)) !== file.sha256)
    return { ok: false, code: "file_hash_mismatch", message: "The file doesn't match the hash in the announcement." };
  if (file.type === "glb") {
    const read = readGlb(bytes, LOGO_MODEL_BUDGET);
    if (!read.ok)
      return { ok: false, code: "logo_model_refused", message: `The 3D logo can't be drawn (${read.why}).` };
  }
  return { ok: true };
}

// packages/core/dist/world.js
function buildWorldEvent(w) {
  const tags = [
    ["d", w.d],
    ["title", w.title]
  ];
  if (w.summary)
    tags.push(["summary", w.summary]);
  tags.push(["r", w.url]);
  if (w.image)
    tags.push(w.image.dimensions ? ["image", w.image.url, w.image.dimensions] : ["image", w.image.url]);
  for (const p of w.previews ?? []) {
    tags.push(p.width && p.height ? ["preview", p.url, p.type, p.sha256, `${p.width}x${p.height}`] : ["preview", p.url, p.type, p.sha256]);
  }
  tags.push(...worldMediaTags(w));
  for (const m of w.modes ?? [])
    tags.push(["mode", m]);
  for (const c of w.capabilities ?? [])
    tags.push(["capability", c]);
  for (const key of ["locomotion", "intensity", "seated"]) {
    const v = w.comfort?.[key];
    if (v)
      tags.push(["comfort", key, v]);
  }
  for (const i of w.inputs ?? [])
    tags.push(["input", i]);
  if (w.perf)
    tags.push(["perf", w.perf]);
  for (const t of w.topics ?? [])
    tags.push(["t", t.toLowerCase()]);
  if (w.languages?.length) {
    tags.push(["L", "ISO-639-1"]);
    for (const l of w.languages)
      tags.push(["l", l, "ISO-639-1"]);
  }
  const warning = w.contentWarning ?? (w.audience === "adult" ? "adult" : void 0);
  if (warning !== void 0)
    tags.push(warning === true ? ["content-warning"] : ["content-warning", warning]);
  if (w.audience)
    tags.push(["audience", w.audience]);
  if (w.category)
    tags.push(["category", w.category]);
  if (w.items)
    tags.push(["items", w.items]);
  for (const e of w.items_only ?? [])
    tags.push(["items-only", e]);
  for (const e of w.items_refused ?? [])
    tags.push(["items-refused", e]);
  for (const e of w.stock ?? [])
    tags.push([STOCK_TAG, e]);
  if (w.status)
    tags.push(["status", w.status]);
  if (w.manifest)
    tags.push(["manifest", w.manifest]);
  for (const p of w.coCreators ?? [])
    tags.push(["p", p, "", "co-creator"]);
  for (const listing of [w.access ?? []].flat())
    tags.push(["a", listing, "", "access"]);
  if (w.byInvitation)
    tags.push(["by-invitation"]);
  if (w.discovery)
    tags.push(["discovery", w.discovery]);
  tags.push(["alt", `Spatial world listing: ${w.title}`]);
  return { kind: WORLD_KIND, created_at: w.createdAt ?? nowSeconds(), tags, content: w.description ?? "" };
}
function single(c, tags, name, required) {
  const found = tags.filter((t) => t[0] === name);
  if (found.length === 0) {
    if (required)
      c.error("missing_tag", `tags.${name}`, `Required tag "${name}" is missing.`);
    return void 0;
  }
  if (found.length > 1)
    c.error("duplicate_tag", `tags.${name}`, `Tag "${name}" must appear once, found ${found.length}.`);
  const v = found[0][1];
  if (v === void 0 || v === "") {
    c.error("empty_tag", `tags.${name}`, `Tag "${name}" has no value.`);
    return void 0;
  }
  return v;
}
function enumValues(c, tags, name, allowed) {
  const out = [];
  for (const t of getTags({ tags }, name)) {
    const v = t[1];
    if (!v)
      continue;
    if (!allowed.includes(v))
      c.warn("unknown_value", `tags.${name}`, `Unknown ${name} "${v}" (ignored by clients that don't know it).`);
    if (!out.includes(v))
      out.push(v);
  }
  return out;
}
function parseWorldEvent(input, opts = {}) {
  const c = new Collector();
  if (typeof input !== "object" || input === null) {
    c.error("not_an_event", "", "Expected a Nostr event object.");
    return c.result(null);
  }
  const e = input;
  if (e.kind !== WORLD_KIND)
    c.error("wrong_kind", "kind", `Expected kind ${WORLD_KIND}, got ${String(e.kind)}.`);
  if (!Array.isArray(e.tags) || !e.tags.every((t) => Array.isArray(t) && t.every((x) => typeof x === "string"))) {
    c.error("invalid_tags", "tags", "tags must be an array of string arrays.");
    return c.result(null);
  }
  if (typeof e.content !== "string")
    c.error("invalid_content", "content", "content must be a string.");
  if (!Number.isInteger(e.created_at))
    c.error("invalid_created_at", "created_at", "created_at must be an integer.");
  if (opts.requireSigned && !hasEventShape(input))
    c.error("not_signed", "", "Expected a signed event with id, pubkey and sig.");
  const pubkey = isHex64(e.pubkey) ? e.pubkey : void 0;
  if (e.pubkey !== void 0 && !pubkey)
    c.error("invalid_pubkey", "pubkey", "pubkey must be 64 lowercase hex characters.");
  const tags = e.tags;
  const d = single(c, tags, "d", true);
  if (d && d.length > LIMITS.maxIdLength)
    c.error("value_too_long", "tags.d", `d must be at most ${LIMITS.maxIdLength} characters.`);
  const title = single(c, tags, "title", true);
  if (title && title.length > LIMITS.maxTitleLength)
    c.warn("value_too_long", "tags.title", "title is unusually long.");
  const url = single(c, tags, "r", true);
  if (url && !isHttpsUrl(url))
    c.error("url_not_https", "tags.r", "The entry URL (r) must be an https URL.");
  single(c, tags, "alt", true);
  const summary = single(c, tags, "summary", false);
  let image;
  const imageTags = getTags({ tags }, "image");
  if (imageTags.length > 1)
    c.warn("duplicate_tag", "tags.image", "Only the first image tag is used.");
  if (imageTags[0]?.[1]) {
    if (isHttpsUrl(imageTags[0][1]))
      image = imageTags[0][2] ? { url: imageTags[0][1], dimensions: imageTags[0][2] } : { url: imageTags[0][1] };
    else
      c.warn("url_not_https", "tags.image", "The preview image must be an https URL; ignored.");
  }
  const previews = [];
  for (const t of getTags({ tags }, "preview")) {
    const [, pUrl, pType, pHash, pDims] = t;
    const drop = (code, message) => c.warn(code, "tags.preview", `${message} The preview is ignored.`);
    if (!pUrl || !isHttpsUrl(pUrl)) {
      drop("url_not_https", "A preview needs an https address.");
      continue;
    }
    if (!pType || !PREVIEW_TYPES.includes(pType)) {
      drop("unknown_value", `Unknown preview type "${pType ?? ""}".`);
      continue;
    }
    if (!isHex64(pHash)) {
      drop("preview_hash_missing", "A preview needs the SHA-256 of its file.");
      continue;
    }
    const type = pType;
    if (previews.some((p) => p.type === type)) {
      drop("duplicate_tag", `Only the first ${type} preview is used.`);
      continue;
    }
    const preview = { url: pUrl, type, sha256: pHash };
    const dims = pDims ? /^(\d{1,5})x(\d{1,5})$/.exec(pDims) : null;
    if (pDims && !dims) {
      drop("preview_dimensions_invalid", "Preview dimensions must look like 4096x2048.");
      continue;
    }
    if (dims) {
      preview.width = Number(dims[1]);
      preview.height = Number(dims[2]);
      const max = PREVIEW_LIMITS[type];
      if (preview.width > max.width || preview.height > max.height || preview.width === 0 || preview.height === 0) {
        drop("preview_too_large", `A ${type} preview may be at most ${max.width}x${max.height}.`);
        continue;
      }
      if ((type === "pano" || type === "pano-soft") && preview.width !== preview.height * 2) {
        drop("preview_not_panorama", `A ${type} preview must be twice as wide as it is tall.`);
        continue;
      }
    }
    previews.push(preview);
  }
  const logos = readLogos(c, tags);
  const media = readMedia(c, tags);
  const modes = enumValues(c, tags, "mode", MODES);
  const capabilities = enumValues(c, tags, "capability", CAPABILITIES);
  const inputs = enumValues(c, tags, "input", INPUTS);
  const comfort = {};
  for (const t of getTags({ tags }, "comfort")) {
    const [, key, value] = t;
    if (!key || !value) {
      c.warn("malformed_tag", "tags.comfort", "comfort tags need a key and a value.");
      continue;
    }
    if (!(key in COMFORT)) {
      c.warn("unknown_value", "tags.comfort", `Unknown comfort key "${key}".`);
      continue;
    }
    const k = key;
    if (comfort[k] !== void 0) {
      c.error("duplicate_tag", `tags.comfort.${k}`, `comfort ${k} must appear once.`);
      continue;
    }
    if (!COMFORT[k].includes(value))
      c.warn("unknown_value", `tags.comfort.${k}`, `Unknown ${k} value "${value}".`);
    comfort[k] = value;
  }
  const perf = single(c, tags, "perf", false);
  if (perf && !PERF_TIERS.includes(perf))
    c.warn("unknown_value", "tags.perf", `Unknown perf tier "${perf}".`);
  const status = single(c, tags, "status", false) ?? "live";
  if (!STATUSES.includes(status))
    c.warn("unknown_value", "tags.status", `Unknown status "${status}".`);
  const topics = [...new Set(getTags({ tags }, "t").map((t) => (t[1] ?? "").toLowerCase()).filter(Boolean))];
  const namespaces = new Set(getTags({ tags }, "L").map((t) => t[1]));
  const languages = [];
  for (const t of getTags({ tags }, "l")) {
    const [, value, ns] = t;
    if (!value)
      continue;
    if (!ns || !namespaces.has(ns))
      c.warn("label_namespace_missing", "tags.l", `Label "${value}" has no matching L namespace tag (NIP-32).`);
    if (ns === "ISO-639-1")
      languages.push(value);
  }
  const cw = getTags({ tags }, "content-warning")[0];
  const contentWarning = cw ? cw[1] ?? "" : void 0;
  let audience;
  const said2 = getTags({ tags }, "audience")[0]?.[1];
  if (said2 !== void 0) {
    if (AUDIENCES.includes(said2))
      audience = said2;
    else
      c.warn("unknown_audience", "tags.audience", `Unknown audience "${said2}"; treated as not stated.`);
  }
  let category;
  const kindOfPlace = getTags({ tags }, "category")[0]?.[1];
  if (kindOfPlace !== void 0) {
    if (CATEGORIES.includes(kindOfPlace))
      category = kindOfPlace;
    else
      c.warn("unknown_category", "tags.category", `Unknown category "${kindOfPlace}"; treated as not stated.`);
  }
  let items;
  const carried = getTags({ tags }, "items")[0]?.[1];
  if (carried !== void 0) {
    if (ITEM_RULES.includes(carried))
      items = carried;
    else {
      items = "none";
      c.warn("unknown_items_rule", "tags.items", `Unknown rule for items "${carried}"; treated as none.`);
    }
  }
  const listed = {};
  for (const [tag, key] of [["items-only", "items_only"], ["items-refused", "items_refused"]]) {
    const said3 = getTags({ tags }, tag);
    if (said3.length)
      listed[key] = said3.map((t) => t[1] ?? "");
  }
  const itemLists = cleanItemLists(listed);
  if (itemLists.skipped)
    c.warn("items_list_entry_skipped", "tags.items-only", `${itemLists.skipped} entr${itemLists.skipped === 1 ? "y" : "ies"} in its lists of items ${itemLists.skipped === 1 ? "isn't" : "aren't"} an item's coordinate or a maker's key; skipped.`);
  if (itemLists.over)
    c.warn("items_list_too_long", "tags.items-only", `Its lists of items name more than ${ITEMS_LISTED_MOST} each; the ${itemLists.over} past that are left out.`);
  const stockSaid = getTags({ tags }, STOCK_TAG);
  const stocked = stockSaid.length ? cleanStock({ stock: stockSaid.map((t) => t[1] ?? "") }) : { skipped: 0, over: 0 };
  if (stocked.skipped)
    c.warn("stock_entry_skipped", "tags.stock", `${stocked.skipped} entr${stocked.skipped === 1 ? "y" : "ies"} in what it stocks ${stocked.skipped === 1 ? "isn't" : "aren't"} a thing's coordinate or a maker's key; skipped.`);
  if (stocked.over)
    c.warn("stock_too_long", "tags.stock", `It stocks more than ${ITEMS_LISTED_MOST}; the ${stocked.over} past that are left out.`);
  if (audience === "adult" && contentWarning === void 0)
    c.warn("adult_without_warning", "tags.audience", "An adult world should also carry a content-warning, which other clients read.");
  if (audience === "kids" && contentWarning !== void 0)
    c.warn("kids_with_warning", "tags.audience", "A world for kids carries a content warning. One of the two is wrong.");
  const manifest = single(c, tags, "manifest", false);
  if (manifest) {
    if (!isHttpsUrl(manifest))
      c.warn("url_not_https", "tags.manifest", "The manifest tag must be an https URL; ignored.");
    else if (new URL(manifest).pathname !== WELL_KNOWN_PATH) {
      c.warn("manifest_not_well_known", "tags.manifest", "Only a manifest at /.well-known/nswp.json can verify the publisher.");
    }
  }
  const coCreators = [];
  for (const t of getTags({ tags }, "p")) {
    if (isHex64(t[1]))
      coCreators.push(t[1]);
    else
      c.warn("invalid_pubkey", "tags.p", "Ignoring a p tag that is not a 64-character hex pubkey.");
  }
  const access = [];
  for (const t of getTags({ tags }, "a")) {
    if (t[3] !== "access")
      continue;
    const listing = cleanListing(t[1]);
    if (!listing)
      c.warn("invalid_coordinate", "tags.a", "Ignoring an access tag that is not a listing's coordinate (30078:<pubkey>:<name>).");
    else if (pubkey && listingSeller(listing) !== pubkey)
      c.warn("access_not_own", "tags.a", "Ignoring an access listing that is sold by another key: a world is sold only by the key that announces it.");
    else if (access.includes(listing))
      continue;
    else if (access.length >= ACCESS_MOST)
      c.warn("too_many_listings", "tags.a", `Only the first ${ACCESS_MOST} access listings are used.`);
    else
      access.push(listing);
  }
  const invitation = getTags({ tags }, "by-invitation");
  if (invitation.length > 1)
    c.warn("duplicate_tag", "tags.by-invitation", "by-invitation appears more than once.");
  if (invitation.some((t) => t.length > 1))
    c.warn("ignored_value", "tags.by-invitation", "by-invitation takes no value; what follows it is ignored.");
  let doorsOnly = false;
  for (const t of getTags({ tags }, "discovery")) {
    const v = t[1];
    if (v === void 0 || v === "")
      c.warn("empty_tag", "tags.discovery", "discovery has no value; treated as not stated (found everywhere).");
    else if (v === "doors")
      doorsOnly = true;
    else if (!WORLD_DISCOVERY.includes(v)) {
      doorsOnly = true;
      c.warn("unknown_discovery", "tags.discovery", `Unknown discovery "${v}"; treated as doors (found only through doors).`);
    }
  }
  const world = {
    d: d ?? "",
    title: title ?? "",
    url: url ? normalizeUrl(url) ?? url : "",
    description: typeof e.content === "string" ? e.content : "",
    previews,
    modes,
    capabilities,
    comfort,
    inputs,
    topics,
    languages,
    status,
    coCreators,
    createdAt: Number.isInteger(e.created_at) ? e.created_at : 0
  };
  if (pubkey) {
    world.pubkey = pubkey;
    if (d)
      world.coordinate = coordinate({ kind: WORLD_KIND, pubkey, identifier: d });
  }
  if (summary)
    world.summary = summary;
  if (image)
    world.image = image;
  if (logos.logo)
    world.logo = logos.logo;
  if (logos.logoModel)
    world.logoModel = logos.logoModel;
  if (media.length)
    world.media = media;
  if (perf)
    world.perf = perf;
  if (contentWarning !== void 0)
    world.contentWarning = contentWarning;
  if (audience)
    world.audience = audience;
  if (category)
    world.category = category;
  if (items)
    world.items = items;
  if (itemLists.lists.items_only)
    world.items_only = itemLists.lists.items_only;
  if (itemLists.lists.items_refused)
    world.items_refused = itemLists.lists.items_refused;
  if (stocked.stock?.length)
    world.stock = stocked.stock;
  if (manifest)
    world.manifest = manifest;
  if (access.length)
    world.access = access;
  if (invitation.length)
    world.byInvitation = true;
  if (doorsOnly)
    world.discovery = "doors";
  return c.result(world);
}
function doorPictureOwed(world) {
  const has2 = (type) => (world.previews ?? []).some((p) => p.type === type);
  if (has2("pano"))
    return null;
  const onlyAPage = !!world.modes?.length && world.modes.every((m) => m === "2d");
  if (onlyAPage)
    return has2("flat") ? null : "flat";
  return "pano";
}
function softPictureMissing(world) {
  const types = (world.previews ?? []).map((p) => p.type);
  return types.includes("pano") && !types.includes("pano-soft");
}

// packages/core/dist/world-fields.js
var FIELDS = {
  d: true,
  title: true,
  url: true,
  summary: true,
  description: true,
  image: true,
  previews: true,
  logo: true,
  logoModel: true,
  media: true,
  modes: true,
  capabilities: true,
  comfort: true,
  inputs: true,
  perf: true,
  topics: true,
  languages: true,
  contentWarning: true,
  audience: true,
  category: true,
  items: true,
  items_only: true,
  items_refused: true,
  stock: true,
  status: true,
  manifest: true,
  coCreators: true,
  access: true,
  byInvitation: true,
  discovery: true,
  createdAt: true
};
var plain = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
function oneLetterOff(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1)
    return false;
  let i = 0;
  while (i < a.length && a[i] === b[i])
    i++;
  if (a.length !== b.length)
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) || a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
}
function worldFieldIssue(input) {
  if (!input || typeof input !== "object" || Array.isArray(input))
    return null;
  const known = Object.keys(FIELDS);
  for (const name of Object.keys(input)) {
    if (Object.hasOwn(FIELDS, name))
      continue;
    const said2 = plain(name);
    const meant = known.find((k) => plain(k) === said2) ?? (said2.length > 3 ? known.find((k) => k.length > 3 && oneLetterOff(said2, plain(k))) : void 0);
    if (meant && !Object.hasOwn(input, meant))
      return `"${name}" isn't a name an announcement is written from, and "${meant}" is. As it stands, what it says would be left out.`;
  }
  return null;
}

// packages/core/dist/offers.js
var DOOR_OFFERS = ["headset", "people", "voice", "items", "saves", "records", "by-invitation", "paid"];
var MORE_OFFERS = ["tips", "doors", "looks", "by-name", "home"];
var OFFERS = [...DOOR_OFFERS, ...MORE_OFFERS];

// packages/core/dist/discovery.js
var LED_THROUGH = ["door", "saved", "history", "address"];
function discoveryOf(world) {
  if (!world || typeof world !== "object")
    return "open";
  if ("tags" in world && Array.isArray(world.tags)) {
    return getTags({ tags: world.tags }, "discovery").some((t) => typeof t[1] === "string" && t[1] !== "" && t[1] !== "open") ? "doors" : "open";
  }
  return world.discovery === "doors" ? "doors" : "open";
}
var keyOf = (world) => typeof world.pubkey === "string" && world.pubkey ? world.pubkey : null;
function findable(world, through) {
  if (discoveryOf(world) === "open")
    return true;
  if (typeof through === "object")
    return keyOf(world) !== null && through.list === keyOf(world);
  return LED_THROUGH.includes(through);
}
function gathered(things, through, worldOf = (t) => t) {
  return things.filter((t) => findable(worldOf(t), through));
}

// packages/core/dist/relay.js
var BITRELAY = "wss://relay.bitblocks.network";
var LIVE_RELAYS = ["wss://nos.lol", "wss://relay.primal.net", "wss://relay.snort.social", "wss://nostr.mom"];
var DEFAULT_RELAYS = [BITRELAY, ...LIVE_RELAYS];
var ROOM_RELAYS = [...LIVE_RELAYS, "wss://offchain.pub", "wss://relay.nostr.net", "wss://nostr.bitcoiner.social", "wss://nostr.oxtr.dev"];
function cleanRelayUrl(url) {
  if (typeof url !== "string" || url.length > 200)
    return "";
  try {
    const u = new URL(url.trim());
    const host = u.hostname;
    if (u.protocol !== "wss:" || u.username || u.password)
      return "";
    if (!host.includes(".") || host.startsWith("[") || /^[0-9.]+$/.test(host) || /\.(local|localhost|internal|lan|home)$/i.test(host))
      return "";
    u.hash = "";
    return u.href.replace(/\/$/, "");
  } catch {
    return "";
  }
}
var RELAY_PICK = {
  /** A person's own relays are used up to this many. */
  most: 6,
  /** There should be this many that are thought to be working, their own or not. */
  least: 3,
  /** Below this, a relay is thought not to be working. One nothing is known of scores 0.5. */
  working: 0.34,
  /** What is remembered of a relay fades: past this many tries, the counts are halved, so lately counts for more. */
  remembered: 8,
  /** A relay that hasn't been tried for this long is given another chance: what was known of it is forgotten. */
  staleMs: 7 * 24 * 3600 * 1e3,
  /** No more relays than this are remembered. */
  kept: 40,
  /** How many of a person's listed relays are taken from their list (NIP-65): enough to find a note on any of them. */
  listed: 24,
  /**
   * Where a look for a visitor's own note on their own device found nothing, how many more of their relays are asked
   * at once, and how long each such wave is waited for. Waves go on until it is found or every listed relay is asked.
   */
  wave: 4,
  waveMs: 3e3,
  /** A relay that ran out of time is asked once more, at the end of the waves, and waited for this long. */
  lateMs: 6e3,
  /** A note of a person's is sent once this many relays said they took it (OK true). Fewer is said, and sent again. */
  took: 3,
  /** At most this many relays have a visitor's own newest note put back on them after a look, each at most once a day. */
  mend: 6,
  /**
   * A person's own note always goes to at least this many of the usual relays too, whether or not enough of their
   * own took it: a world that hasn't their relay list yet looks only there, and the list itself is found only there.
   */
  usual: 1,
  /** How long a look waits for a person's relay list, at the most, while the usual relays are asked. */
  listWaitMs: 6e3,
  /**
   * Once one relay has given what was asked for (a person's relay list, or their note), how long the rest are given
   * before it is taken: a newer one may be on another. Sooner where every relay asked has answered. So one relay
   * that never answers holds nothing up once another has answered with it.
   */
  graceMs: 1e3,
  /**
   * The same, where what comes later still replaces what was shown first (`queryRelays`, `soonMs` with `onRest`): a
   * name, a score, what is for sale. Short, as nothing is lost by it.
   */
  soonMs: 300,
  /** BitRelay is one relay more: once every other has finished and one has answered, it is waited for this much longer. */
  oneMoreMs: 500
};
var allButOneMore = async (urls, all, status, answer) => {
  const others = all.filter((_, i) => cleanRelayUrl(urls[i]) !== BITRELAY);
  const whole = Promise.all(all).then(() => ({ left: false }));
  if (!others.length || others.length === all.length)
    return whole;
  let timer;
  const without = Promise.all(others).then(() => new Promise((resolve2) => {
    if (Object.entries(status).some(([url, said2]) => said2 === answer && cleanRelayUrl(url) !== BITRELAY))
      timer = setTimeout(() => resolve2({ left: true }), RELAY_PICK.oneMoreMs);
  }));
  return Promise.race([whole, without]).finally(() => clearTimeout(timer));
};
var RELAY_ANSWER_MS = 1500;
var RELAY_KEEP_MS = 3e4;
var RELAY_SUBS_PER_SOCKET = 8;
var RELAY_ASK_MOST = { tagValues: 100, authors: 500, filters: 8 };
function relayQuestions(filters) {
  const mostOf = (key) => key.startsWith("#") ? RELAY_ASK_MOST.tagValues : key === "authors" ? RELAY_ASK_MOST.authors : Infinity;
  const small = [];
  const cut = (f) => {
    for (const [key, list] of Object.entries(f)) {
      const most = mostOf(key);
      if (!Array.isArray(list) || list.length <= most)
        continue;
      for (let i = 0; i < list.length; i += most)
        cut({ ...f, [key]: list.slice(i, i + most) });
      return;
    }
    small.push(f);
  };
  filters.forEach(cut);
  const questions = [];
  let held = {};
  for (const f of small) {
    const sizes = Object.entries(f).flatMap(([key, list]) => Array.isArray(list) && mostOf(key) < Infinity ? [[key, list.length]] : []);
    const last = questions.at(-1);
    if (last && last.length < RELAY_ASK_MOST.filters && sizes.every(([key, n]) => (held[key] ?? 0) + n <= mostOf(key)))
      last.push(f);
    else {
      questions.push([f]);
      held = {};
    }
    for (const [key, n] of sizes)
      held[key] = (held[key] ?? 0) + n;
  }
  return questions;
}
var AUTH_KIND = 22242;
var RELAY_AUTH_MS = 4e3;
function isRelayAuthFor(event, relay, challenge2) {
  if (!verifyEvent(event) || event.kind !== AUTH_KIND || event.content !== "")
    return false;
  const one = (name) => event.tags.filter((t) => t[0] === name);
  const r = one("relay"), c = one("challenge");
  return r.length === 1 && c.length === 1 && r[0][1] === relay && c[0][1] === challenge2;
}
function signInOn(c, auth) {
  if (c.signIn)
    return c.signIn;
  if (c.ended)
    return Promise.resolve(false);
  const attempt = (async () => {
    if (!c.challenge)
      await new Promise((resolve2) => {
        const waiters = c.challengeWait ??= /* @__PURE__ */ new Set();
        const go = () => {
          clearTimeout(timer);
          waiters.delete(go);
          resolve2();
        };
        const timer = setTimeout(go, RELAY_ANSWER_MS);
        waiters.add(go);
      });
    const challenge2 = c.challenge;
    if (!challenge2 || c.ended)
      return false;
    let event = null;
    try {
      event = await auth(c.url, challenge2);
    } catch {
      event = null;
    }
    if (!event || !isRelayAuthFor(event, c.url, challenge2) || c.ended || c.challenge !== challenge2)
      return false;
    const sent = event;
    return new Promise((resolve2) => {
      const timer = setTimeout(() => finish(false), RELAY_AUTH_MS);
      const finish = (ok) => {
        clearTimeout(timer);
        if (c.authWait?.id === sent.id)
          c.authWait = void 0;
        resolve2(ok);
      };
      c.authWait = { id: sent.id, done: finish };
      try {
        c.ws.send(JSON.stringify(["AUTH", sent]));
      } catch {
        finish(false);
      }
    });
  })();
  c.signIn = attempt;
  void attempt.then((ok) => {
    if (!ok && c.signIn === attempt)
      c.signIn = void 0;
  });
  return attempt;
}
var wantsAuth = (words) => typeof words === "string" && words.startsWith("auth-required:");
var conns = /* @__PURE__ */ new Map();
var keepMs = () => typeof document !== "undefined" ? RELAY_KEEP_MS : 0;
var relayCounts = { opened: 0, shared: 0 };
function endConn(c, status) {
  if (c.ended)
    return;
  c.ended = true;
  c.authWait?.done(false);
  for (const go of [...c.challengeWait ?? []])
    go();
  clearTimeout(c.idle);
  const list = conns.get(c.url)?.filter((x) => x !== c) ?? [];
  if (list.length)
    conns.set(c.url, list);
  else
    conns.delete(c.url);
  c.ws.onopen = c.ws.onerror = c.ws.onclose = c.ws.onmessage = null;
  try {
    c.ws.close();
  } catch {
  }
  const users = [...c.users];
  c.users.clear();
  for (const u of users)
    u.ended(status);
}
function joinRelay(url, user) {
  let c = conns.get(url)?.find((x) => !x.ended && !x.stale && x.users.size < RELAY_SUBS_PER_SOCKET);
  if (c)
    relayCounts.shared++;
  else {
    let ws;
    try {
      ws = new WebSocket(url);
    } catch (e) {
      return `error: ${e instanceof Error ? e.message : String(e)}`;
    }
    relayCounts.opened++;
    const made = { url, ws, open: false, ended: false, users: /* @__PURE__ */ new Set(), idle: void 0, heard: 0, stale: false };
    c = made;
    conns.set(url, [...conns.get(url) ?? [], made]);
    ws.onopen = () => {
      made.open = true;
      for (const u of [...made.users])
        u.opened();
    };
    ws.onerror = () => endConn(made, "error: connection failed");
    ws.onclose = () => endConn(made, "closed");
    ws.onmessage = (msg) => {
      made.heard++;
      let data;
      try {
        data = JSON.parse(String(msg.data));
      } catch {
        return;
      }
      if (!Array.isArray(data))
        return;
      if (data[0] === "AUTH" && typeof data[1] === "string") {
        if (made.challenge !== data[1] && made.challenge)
          made.signIn = void 0;
        made.challenge = data[1];
        for (const go of [...made.challengeWait ?? []])
          go();
        return;
      }
      if (data[0] === "OK" && made.authWait && data[1] === made.authWait.id)
        return made.authWait.done(data[2] === true);
      for (const u of [...made.users])
        u.heard(data);
    };
  }
  clearTimeout(c.idle);
  c.idle = void 0;
  c.users.add(user);
  return c;
}
function leaveRelay(c, user) {
  if (!c.users.delete(user) || c.users.size || c.ended)
    return;
  const keep = keepMs();
  if (!keep || c.stale)
    endConn(c, "closed");
  else
    c.idle = setTimeout(() => endConn(c, "closed"), keep);
}
async function queryRelays(relays, filter, timeoutMs = 4e3, o = {}) {
  const filters = Array.isArray(filter) ? filter : [filter];
  if (!filters.length)
    return { events: [], relays: {} };
  const parts2 = relayQuestions(filters);
  const byId = /* @__PURE__ */ new Map();
  const status = {};
  let soon;
  let answerSoon = () => {
  };
  const early = o.soonMs === void 0 ? null : new Promise((resolve2) => answerSoon = () => resolve2("early"));
  const maybeSoon = () => {
    if (early && soon === void 0 && byId.size && Object.values(status).includes("eose"))
      soon = setTimeout(answerSoon, o.soonMs);
  };
  const urls = [...new Set(relays)];
  let left = false;
  const all = allButOneMore(urls, urls.map((url) => new Promise((resolve2) => {
    const name = `nswp-${Math.random().toString(36).slice(2, 10)}`;
    let part = 0;
    let subId = name;
    let conn = null;
    let asked = false;
    const joinedAt = Date.now();
    const fair = Math.min(timeoutMs, RELAY_ANSWER_MS);
    let deadline = joinedAt + timeoutMs;
    let hardest = deadline;
    let heardBefore = 0;
    let signing = false;
    const done = (s) => {
      if (status[url])
        return;
      status[url] = s;
      if (left)
        o.onLate?.({ [url]: s });
      clearTimeout(timer);
      const c = conn;
      if (c && !c.ended) {
        try {
          if (asked && c.open)
            c.ws.send(JSON.stringify(["CLOSE", subId]));
        } catch {
        }
        if (s === "timeout" && c.heard === heardBefore)
          c.stale = true;
        leaveRelay(c, user);
      }
      maybeSoon();
      resolve2();
    };
    const due = () => {
      const left2 = deadline - Date.now();
      if (left2 > 1)
        timer = setTimeout(due, left2);
      else
        done("timeout");
    };
    let timer = setTimeout(due, timeoutMs);
    const user = {
      opened() {
        if (status[url] || asked || !conn)
          return;
        asked = true;
        conn.ws.send(JSON.stringify(["REQ", subId, ...parts2[part]]));
        const now = Date.now();
        hardest = now + timeoutMs + fair;
        if (now + fair > deadline) {
          deadline = now + fair;
          clearTimeout(timer);
          timer = setTimeout(due, fair);
        }
      },
      heard(data) {
        if (data[1] !== subId)
          return;
        if (data[0] === "EVENT") {
          if (verifyEvent(data[2])) {
            const fresh = !byId.has(data[2].id);
            byId.set(data[2].id, data[2]);
            maybeSoon();
            if (fresh && o.onEvent) {
              try {
                o.onEvent(data[2]);
              } catch {
              }
            }
          }
          deadline = Math.max(deadline, Math.min(Date.now() + fair, hardest));
        } else if (data[0] === "EOSE") {
          if (part + 1 >= parts2.length || !conn)
            return done("eose");
          conn.ws.send(JSON.stringify(["CLOSE", subId]));
          subId = `${name}-${++part}`;
          deadline = Math.max(deadline, Math.min(Date.now() + fair, hardest));
          conn.ws.send(JSON.stringify(["REQ", subId, ...parts2[part]]));
        } else if (data[0] === "CLOSED") {
          const c = conn;
          if (!o.auth || signing || !c || !wantsAuth(data[2]))
            return done(`closed: ${String(data[2] ?? "")}`);
          signing = true;
          const refused = `closed: ${String(data[2] ?? "")}`;
          clearTimeout(timer);
          void signInOn(c, o.auth).then((ok) => {
            if (status[url])
              return;
            if (!ok || c.ended)
              return done(refused);
            try {
              c.ws.send(JSON.stringify(["REQ", subId, ...parts2[part]]));
            } catch {
              return done(refused);
            }
            const now = Date.now();
            deadline = now + timeoutMs;
            hardest = now + timeoutMs + fair;
            timer = setTimeout(due, timeoutMs);
          });
        }
      },
      ended: (s) => done(s)
    };
    const joined = joinRelay(url, user);
    if (typeof joined === "string")
      return done(joined);
    conn = joined;
    heardBefore = joined.heard;
    if (joined.open)
      user.opened();
  })), status, "eose").then((got) => (left = got.left, clearTimeout(soon), "whole"));
  const so = () => ({ events: [...byId.values()], relays: { ...status } });
  if (!early || await Promise.race([all, early]) === "whole") {
    await all;
    return so();
  }
  void all.then(() => {
    try {
      o.onRest?.(so());
    } catch {
    }
  });
  return { ...so(), early: true };
}
function latestAddressable(events) {
  const best = /* @__PURE__ */ new Map();
  for (const e of events) {
    const d = e.tags.find((t) => t[0] === "d")?.[1] ?? "";
    const key = `${e.kind}:${e.pubkey}:${d}`;
    const cur = best.get(key);
    if (!cur || e.created_at > cur.created_at || e.created_at === cur.created_at && e.id < cur.id)
      best.set(key, e);
  }
  return [...best.values()];
}
async function publishEvent(relays, event, timeoutMs = 6e3, o = {}) {
  const status = {};
  const urls = [...new Set(relays)];
  let left = false;
  const got = await allButOneMore(urls, urls.map((url) => new Promise((resolve2) => {
    let conn = null;
    let sent = false;
    let signing = false;
    const done = (s) => {
      if (status[url])
        return;
      status[url] = s;
      if (left)
        o.onLate?.({ [url]: s });
      clearTimeout(timer);
      if (conn && !conn.ended)
        leaveRelay(conn, user);
      resolve2();
    };
    let timer = setTimeout(() => done("timeout"), timeoutMs);
    const user = {
      opened() {
        if (status[url] || sent || !conn)
          return;
        sent = true;
        conn.ws.send(JSON.stringify(["EVENT", event]));
      },
      heard(data) {
        if (data[0] !== "OK" || data[1] !== event.id)
          return;
        if (data[2])
          return done("ok");
        const refused = `rejected: ${String(data[3] ?? "")}`;
        const c = conn;
        if (!o.auth || signing || !c || !wantsAuth(data[3]))
          return done(refused);
        signing = true;
        clearTimeout(timer);
        void signInOn(c, o.auth).then((ok) => {
          if (status[url])
            return;
          if (!ok || c.ended)
            return done(refused);
          try {
            c.ws.send(JSON.stringify(["EVENT", event]));
          } catch {
            return done(refused);
          }
          timer = setTimeout(() => done("timeout"), timeoutMs);
        });
      },
      // As before: a connection that fails says so; one closed with no OK is waited out to the bound.
      ended: (s) => void (s.startsWith("error") && done(s))
    };
    const joined = joinRelay(url, user);
    if (typeof joined === "string")
      return done(joined);
    conn = joined;
    if (joined.open)
      user.opened();
  })), status, "ok");
  left = got.left;
  return { relays: { ...status } };
}

// packages/core/dist/owner-lists.js
var LIST_KIND = 30078;
var LIST_NAMESPACE = "nswp";
var OWNER_LIST_LIMITS = { read: 2e3, write: 500, ahead: 600, root: 4 };
var NAMESPACE = /^[a-z0-9][a-z0-9._-]{0,63}$/;
var D = /^([^:]*):governance:([^:]*):v([^:]*):([\s\S]*)$/;
var HEX = (n) => new RegExp(`^[0-9a-f]{${n}}$`);
var HEX1282 = HEX(128);
var no = (reason) => ({ ok: false, reason });
function isListSubject(subject) {
  if (typeof subject !== "string")
    return false;
  const m = /^(0|[1-9][0-9]{0,4}):([0-9a-f]{64}):([\s\S]*)$/.exec(subject);
  if (!m || Number(m[1]) > 65535)
    return false;
  const name = m[3];
  if (!name || new TextEncoder().encode(name).length > 512)
    return false;
  return !/[\u0000-\u001f\u007f]/.test(name);
}
function listD(scope, subject, namespace = LIST_NAMESPACE) {
  return `${namespace}:governance:${scope}:v1:${subject}`;
}
function cleanRoot(root) {
  const keys = Array.isArray(root) ? root : [root];
  if (keys.length < 1 || keys.length > OWNER_LIST_LIMITS.root || !keys.every(isHex64))
    return null;
  return [...new Set(keys)];
}
var shaped = (e) => {
  const v = e;
  return !!v && typeof v === "object" && isHex64(v.id) && isHex64(v.pubkey) && typeof v.sig === "string" && HEX1282.test(v.sig) && Number.isInteger(v.kind) && Number.isInteger(v.created_at) && typeof v.content === "string" && Array.isArray(v.tags) && v.tags.every((t) => Array.isArray(t) && t.every((x) => typeof x === "string"));
};
function readOwnerList(event, o = {}) {
  const now = o.now ?? Math.floor(Date.now() / 1e3);
  if (!shaped(event))
    return no("not_an_event");
  const e = event;
  if (e.kind !== LIST_KIND)
    return no("wrong_kind");
  const ds = e.tags.filter((t) => t[0] === "d");
  const m = ds.length === 1 ? D.exec(ds[0][1] ?? "") : null;
  if (!m || !NAMESPACE.test(m[1]) || !/^[0-9]+$/.test(m[3]))
    return no("bad_d");
  const [, , scope, version, subject] = m;
  if (version !== "1")
    return no("unsupported_version");
  if (scope !== "user-allow" && scope !== "user-deny")
    return no("unsupported_scope");
  if (!isListSubject(subject))
    return no("bad_subject");
  const one = (name, value) => {
    const found = e.tags.filter((t) => t[0] === name);
    return found.length === 1 && found[0][1] === value;
  };
  if (!one("v", version) || !one("scope", scope) || !one("subject", subject))
    return no("tag_mismatch");
  const root = o.root === void 0 ? [subject.slice(subject.indexOf(":") + 1, subject.indexOf(":") + 65)] : cleanRoot(o.root);
  if (!root || !root.includes(e.pubkey))
    return no("wrong_signer");
  if (e.content !== "")
    return no("content_not_empty");
  const people = e.tags.filter((t) => t[0] === "p");
  if (people.length > OWNER_LIST_LIMITS.read)
    return no("too_many_entries");
  if (e.created_at > now + OWNER_LIST_LIMITS.ahead)
    return no("from_the_future");
  let signed = false;
  try {
    signed = verifyEvent({ ...e, tags: e.tags.map((t) => [...t]) });
  } catch {
    signed = false;
  }
  if (!signed)
    return no("bad_signature");
  const entries = [];
  let skipped = 0;
  for (const t of people) {
    const key = t[1];
    if (!isHex64(key))
      skipped++;
    else if (!entries.includes(key))
      entries.push(key);
  }
  entries.sort();
  return { ok: true, scope, subject, signer: e.pubkey, entries, skipped };
}
function ownerListTemplate(o) {
  const people = [...new Set(o.people)].sort();
  if (!isListSubject(o.subject) || people.length > OWNER_LIST_LIMITS.write || !people.every(isHex64))
    return null;
  return {
    kind: LIST_KIND,
    created_at: o.createdAt,
    content: "",
    tags: [["d", listD(o.scope, o.subject, o.namespace)], ["v", "1"], ["scope", o.scope], ["subject", o.subject], ...people.map((p) => ["p", p])]
  };
}
var NOT_READ = ["client", ...SITE_MARKS];

// packages/core/dist/manifest.js
var KEEPERS_MOST = OWNER_LIST_LIMITS.root;
var stringArray = (v) => Array.isArray(v) && v.every((x) => typeof x === "string");
var ENTRY_POINT = /^[A-Za-z0-9._-]{1,128}$/;
function wellKnownUrl(urlOrOrigin) {
  return new URL(WELL_KNOWN_PATH, new URL(urlOrOrigin).origin).href;
}
function parseManifest(input, opts = {}) {
  const c = new Collector();
  if (opts.byteLength !== void 0 && opts.byteLength > LIMITS.manifestBytes) {
    c.error("manifest_too_large", "", `Manifests are limited to ${LIMITS.manifestBytes} bytes.`);
  }
  if (!isPlainObject(input)) {
    c.error("not_an_object", "", "The manifest must be a JSON object.");
    return c.result(null);
  }
  const schema = input.schema;
  if (typeof schema !== "string" || !schema.startsWith("nswp/manifest/")) {
    c.error("schema_mismatch", "schema", `schema must be "${SCHEMAS.manifest}".`);
  } else if (schema !== SCHEMAS.manifest) {
    c.warn("schema_version", "schema", `Manifest declares ${schema}; this library implements ${SCHEMAS.manifest}.`);
  }
  let listing = "allow";
  if (input.listing !== void 0) {
    if (input.listing === "allow" || input.listing === "deny")
      listing = input.listing;
    else
      c.warn("unknown_value", "listing", 'listing must be "allow" or "deny"; treating as "allow".');
  }
  const publishers = {};
  if (!isPlainObject(input.publishers)) {
    c.error("missing_field", "publishers", "publishers must be an object keyed by hex pubkey.");
  } else {
    for (const [pk, v] of Object.entries(input.publishers)) {
      if (!isHex64(pk)) {
        c.error("invalid_pubkey", `publishers.${pk}`, "Publisher keys must be 64 lowercase hex characters.");
        continue;
      }
      if (!isPlainObject(v) || !stringArray(v.worlds)) {
        c.error("invalid_field", `publishers.${pk}.worlds`, "Each publisher needs a worlds array of world IDs.");
        continue;
      }
      publishers[pk] = { worlds: v.worlds };
    }
  }
  const worlds2 = {};
  if (!isPlainObject(input.worlds)) {
    c.error("missing_field", "worlds", "worlds must be an object keyed by world ID.");
  } else {
    for (const [id, raw] of Object.entries(input.worlds)) {
      const p = `worlds.${id}`;
      if (!isPlainObject(raw) || !isPlainObject(raw.entry) || !isHttpsUrl(raw.entry.url)) {
        c.error("invalid_entry", `${p}.entry.url`, "Each world needs entry.url as an https URL.");
        continue;
      }
      const modes = stringArray(raw.entry.modes) ? raw.entry.modes : [];
      for (const m of modes)
        if (!MODES.includes(m))
          c.warn("unknown_value", `${p}.entry.modes`, `Unknown mode "${m}".`);
      const w = {
        entry: { url: normalizeUrl(raw.entry.url), modes },
        entryPoints: [],
        capabilities: stringArray(raw.capabilities) ? raw.capabilities : []
      };
      if (raw.entry_points !== void 0) {
        if (!stringArray(raw.entry_points))
          c.warn("invalid_field", `${p}.entry_points`, "entry_points must be an array of strings.");
        else {
          for (const ep of raw.entry_points) {
            if (ENTRY_POINT.test(ep))
              w.entryPoints.push(ep);
            else
              c.warn("invalid_entry_point", `${p}.entry_points`, `Entry point "${ep}" may only use letters, digits, ".", "_" and "-".`);
          }
        }
      }
      if (isPlainObject(raw.avatar)) {
        const a = raw.avatar;
        w.avatar = { formats: stringArray(a.formats) ? a.formats : [] };
        if (typeof a.max_file_size_mb === "number")
          w.avatar.maxFileSizeMb = a.max_file_size_mb;
        if (typeof a.max_triangles === "number")
          w.avatar.maxTriangles = a.max_triangles;
        if (Array.isArray(a.height) && a.height.length === 2 && a.height.every((n) => typeof n === "number" && Number.isFinite(n) && n > 0) && a.height[0] <= a.height[1])
          w.avatar.height = [a.height[0], a.height[1]];
        else if (a.height !== void 0)
          c.warn("invalid_field", `${p}.avatar.height`, "avatar.height must be [least, most] in metres; ignored.");
        if (a.dress === "own")
          w.avatar.dress = "own";
        else if (a.dress !== void 0)
          c.warn("invalid_field", `${p}.avatar.dress`, 'avatar.dress may only be "own"; ignored.');
      }
      if (raw.multiplayer !== void 0) {
        if (isPlainObject(raw.multiplayer) && isWssUrl(raw.multiplayer.endpoint)) {
          w.multiplayer = { endpoint: raw.multiplayer.endpoint };
          if (typeof raw.multiplayer.auth === "string")
            w.multiplayer.auth = raw.multiplayer.auth;
        } else
          c.warn("invalid_field", `${p}.multiplayer.endpoint`, "multiplayer.endpoint must be a wss URL; ignored.");
      }
      if (isPlainObject(raw.budgets) && typeof raw.budgets.initial_download_mb === "number") {
        w.budgets = { initialDownloadMb: raw.budgets.initial_download_mb };
      }
      if (raw.airlock !== void 0) {
        if (isHttpsUrl(raw.airlock))
          w.airlock = raw.airlock;
        else
          c.warn("url_not_https", `${p}.airlock`, "airlock must be an https URL; ignored.");
      }
      if (raw.access !== void 0) {
        if (!stringArray(raw.access))
          c.warn("invalid_field", `${p}.access`, "access must be an array of listing coordinates; ignored.");
        else {
          const access = [];
          for (const said2 of raw.access) {
            const listing2 = cleanListing(said2);
            if (!listing2)
              c.warn("invalid_listing", `${p}.access`, "Ignoring an access entry that is not a listing's coordinate (30078:<pubkey>:<name>).");
            else if (!publishers[listingSeller(listing2)]?.worlds.includes(id))
              c.warn("access_not_own", `${p}.access`, "Ignoring an access listing sold by a key that isn't a publisher of this world.");
            else if (access.includes(listing2))
              continue;
            else if (access.length >= ACCESS_MOST)
              c.warn("too_many_listings", `${p}.access`, `Only the first ${ACCESS_MOST} access listings are used.`);
            else
              access.push(listing2);
          }
          if (access.length)
            w.access = access;
        }
      }
      if (raw.keepers !== void 0) {
        const said2 = Array.isArray(raw.keepers) ? raw.keepers : [];
        const keepers = [...new Set(said2.filter(isHex64))];
        if (!Array.isArray(raw.keepers) || keepers.length !== said2.length)
          c.warn("invalid_keeper", `${p}.keepers`, "keepers must be a list of 64 lowercase hex keys; anything else is left out.");
        if (keepers.length > KEEPERS_MOST)
          c.warn("too_many_keepers", `${p}.keepers`, `Only the first ${KEEPERS_MOST} keepers are used.`);
        if (keepers.length)
          w.keepers = keepers.slice(0, KEEPERS_MOST);
      }
      if (raw.by_invitation !== void 0) {
        if (raw.by_invitation === true)
          w.byInvitation = true;
        else if (raw.by_invitation !== false)
          c.warn("invalid_field", `${p}.by_invitation`, "by_invitation must be true or false; ignored.");
      }
      if (raw.guest_items !== void 0) {
        if (raw.guest_items === false)
          w.guestItems = false;
        else if (raw.guest_items !== true)
          c.warn("invalid_field", `${p}.guest_items`, "guest_items must be true or false; ignored.");
      }
      if (raw.guests !== void 0) {
        if (raw.guests === false)
          w.guests = false;
        else if (raw.guests !== true)
          c.warn("invalid_field", `${p}.guests`, "guests must be true or false; ignored.");
      }
      if (raw.named_only !== void 0) {
        if (raw.named_only === true)
          w.namedOnly = true;
        else if (raw.named_only !== false)
          c.warn("invalid_field", `${p}.named_only`, "named_only must be true or false; ignored.");
      }
      worlds2[id] = w;
    }
  }
  const relays = [];
  if (input.relays !== void 0) {
    if (!stringArray(input.relays))
      c.warn("invalid_field", "relays", "relays must be an array of wss URLs.");
    else
      for (const r of input.relays)
        isWssUrl(r) ? relays.push(r) : c.warn("invalid_relay", "relays", `Ignoring relay "${r}" (not wss).`);
  }
  let kit;
  if (input.kit !== void 0) {
    if (parseKitVersion(input.kit))
      kit = input.kit;
    else
      c.warn("invalid_field", "kit", 'kit must be a version such as "0.21.0"; ignoring it.');
  }
  if (input.items_offered !== void 0 && !Array.isArray(input.items_offered))
    c.warn("invalid_field", "items_offered", "items_offered must be an array of item coordinates or naddrs.");
  const offered = itemsOffered(input);
  return c.result({ schema: typeof schema === "string" ? schema : SCHEMAS.manifest, listing, publishers, worlds: worlds2, relays, ...kit ? { kit } : {}, ...offered.length ? { itemsOffered: offered } : {} });
}
function verifyOrigin(world, manifest, manifestUrl) {
  const checks = [];
  let entryOrigin = null;
  try {
    entryOrigin = new URL(world.url).origin;
  } catch {
  }
  const fetchedFrom = (() => {
    try {
      return new URL(manifestUrl);
    } catch {
      return null;
    }
  })();
  const sameOrigin = !!entryOrigin && !!fetchedFrom && fetchedFrom.origin === entryOrigin && fetchedFrom.pathname === WELL_KNOWN_PATH;
  checks.push({
    name: "same_origin",
    ok: sameOrigin,
    message: sameOrigin ? `Manifest fetched from ${entryOrigin}${WELL_KNOWN_PATH}.` : "The manifest was not fetched from the world's own well-known path."
  });
  const pub = world.pubkey ? manifest.publishers[world.pubkey] : void 0;
  checks.push({
    name: "publisher_listed",
    ok: !!pub,
    message: pub ? "The origin lists this publisher key." : "The origin does not list this publisher key."
  });
  const listed = !!pub && pub.worlds.includes(world.d);
  checks.push({
    name: "world_listed",
    ok: listed,
    message: listed ? `World "${world.d}" is listed for this publisher.` : `World "${world.d}" is not listed for this publisher.`
  });
  const mw = manifest.worlds[world.d];
  const urlMatch = !!mw && normalizeUrl(mw.entry.url) === normalizeUrl(world.url);
  checks.push({
    name: "entry_url_matches",
    ok: urlMatch,
    message: urlMatch ? "Entry URL matches the manifest." : "The announcement's entry URL differs from the manifest's."
  });
  return { verified: checks.every((ch) => ch.ok), checks };
}
async function fetchManifest(urlOrOrigin, fetchImpl = fetch, timeoutMs = 8e3) {
  const url = wellKnownUrl(urlOrOrigin);
  const issues = [];
  const issue = (code, message) => issues.push({ code, path: "manifest", message });
  if (!url.startsWith("https://")) {
    issue("url_not_https", "Manifests are only fetched over https.");
    return { url, issues, warnings: [] };
  }
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetchImpl(url, { redirect: "error", signal: ctl.signal, headers: { accept: "application/json" }, credentials: "omit" });
    const corsHeader = res.headers.get("access-control-allow-origin");
    if (!res.ok) {
      issue(res.status === 404 ? "manifest_not_found" : "manifest_http_error", `The manifest request returned HTTP ${res.status}.`);
      return { url, issues, warnings: [], corsHeader };
    }
    if (res.type === "opaqueredirect" || res.redirected) {
      issue("manifest_redirected", "The manifest URL redirected; redirects are not followed.");
      return { url, issues, warnings: [], corsHeader };
    }
    const text2 = await res.text();
    const byteLength = new TextEncoder().encode(text2).length;
    let json;
    try {
      json = JSON.parse(text2);
    } catch {
      issue("manifest_not_json", "The manifest is not valid JSON.");
      return { url, issues, warnings: [], corsHeader };
    }
    const parsed = parseManifest(json, { byteLength });
    if (!parsed.ok)
      return { url, issues: [...issues, ...parsed.errors], warnings: parsed.warnings, corsHeader };
    const warnings = [...parsed.warnings];
    if (corsHeader !== null && corsHeader !== "*") {
      warnings.push({ code: "cors_restricted", path: "manifest", message: `Access-Control-Allow-Origin is "${corsHeader}"; it should be "*".` });
    }
    return { url, manifest: parsed.value, issues, warnings, corsHeader };
  } catch (err) {
    const aborted = err instanceof Error && err.name === "AbortError";
    issue(aborted ? "manifest_timeout" : "manifest_unreachable", aborted ? "The manifest request timed out." : "The manifest could not be fetched (offline, redirected, or missing Access-Control-Allow-Origin: *).");
    return { url, issues, warnings: [] };
  } finally {
    clearTimeout(timer);
  }
}

// packages/core/dist/avatar.js
var LOOK_PARTS = {
  build: ["medium", "slight", "broad"],
  head: ["round", "square", "tall", "wedge", "flat", "faceted"],
  face: ["band", "split", "dots", "tee", "slit", "wide"],
  accessory: ["none", "antenna", "halo", "hat", "crest", "fins"],
  body: ["cloak", "coat", "plate", "robe"],
  shoulders: ["none", "pads", "mantle", "collar"],
  pattern: ["plain", "halves", "stripe", "bands", "yoke"],
  finish: ["matte", "gloss", "sheen"]
};
var LOOK_COLORS = ["color", "accent", "light"];
var LOOK_FIELDS = [...LOOK_COLORS, ...Object.keys(LOOK_PARTS), "eye", "chest"];

// packages/core/dist/arrival.js
var decoder2 = new TextDecoder();

// packages/core/dist/portal.js
var ENTRY_POINT2 = /^[A-Za-z0-9._-]{1,128}$/;
function parsePortal(input) {
  const c = new Collector();
  if (!isPlainObject(input)) {
    c.error("not_an_object", "", "A portal must be a JSON object.");
    return c.result(null);
  }
  if (typeof input.schema !== "string" || !input.schema.startsWith("nswp/portal/"))
    c.error("schema_mismatch", "schema", `schema must be "${SCHEMAS.portal}".`);
  if (typeof input.label !== "string" || input.label.trim() === "")
    c.error("missing_field", "label", "A portal needs a label.");
  const dest = {};
  const d = input.destination;
  if (!isPlainObject(d))
    c.error("missing_field", "destination", "A portal needs a destination.");
  else {
    if (d.naddr !== void 0) {
      try {
        const p = decodeNaddr(String(d.naddr));
        if (p.kind !== WORLD_KIND)
          c.warn("unexpected_kind", "destination.naddr", `naddr points at kind ${p.kind}, not a world (${WORLD_KIND}).`);
        dest.naddr = String(d.naddr);
      } catch {
        c.error("naddr_invalid", "destination.naddr", "destination.naddr is not a valid naddr.");
      }
    }
    if (d.url !== void 0) {
      const chk = checkDestination(String(d.url));
      if (chk.ok)
        dest.url = chk.value.url;
      else
        c.error(chk.error.code, "destination.url", chk.error.message);
    }
    if (dest.naddr === void 0 && dest.url === void 0 && c.errors.length === 0) {
      c.error("missing_field", "destination", "destination needs an naddr or a url.");
    }
    if (d.entry_point !== void 0) {
      if (typeof d.entry_point === "string" && ENTRY_POINT2.test(d.entry_point))
        dest.entryPoint = d.entry_point;
      else
        c.warn("invalid_entry_point", "destination.entry_point", "Ignoring an invalid entry point.");
    }
  }
  const portal = { schema: String(input.schema ?? SCHEMAS.portal), label: String(input.label ?? ""), destination: dest };
  if (isPlainObject(input.transition) && typeof input.transition.preferred_style === "string") {
    portal.transition = { preferredStyle: input.transition.preferred_style };
  }
  return c.result(portal);
}

// packages/core/dist/relay-discovery.js
var DISCOVERY = {
  /** A finding older than this says nothing about now, in seconds. */
  freshSec: 3 * 86400,
  /** A relay is taken only where this many different monitors found it working. */
  agree: 2,
  /** No more than this many are offered as a backup. */
  most: 6,
  /** A relay slower to open than this, by every monitor's count, is no backup, in milliseconds. */
  slowMs: 2500
};

// packages/core/dist/nip44.js
var SALT = utf8ToBytes("nip44-v2");
var decoder3 = new TextDecoder("utf-8", { fatal: true });

// packages/core/dist/room.js
var POSE_FLOATS = 22;
var POSE_BYTES = POSE_FLOATS * 4;

// packages/core/dist/hypot.js
function hypot3(a, b, c) {
  const x = Math.abs(a), y = Math.abs(b), z = Math.abs(c);
  const xNaN = x !== x, yNaN = y !== y, zNaN = z !== z;
  let max = 0;
  if (!xNaN && x > max)
    max = x;
  if (!yNaN && y > max)
    max = y;
  if (!zNaN && z > max)
    max = z;
  if (max === Infinity)
    return Infinity;
  if (xNaN || yNaN || zNaN)
    return NaN;
  if (max === 0)
    return 0;
  let sum = 0, compensation = 0;
  let n = x / max;
  let summand = n * n - compensation;
  let preliminary = sum + summand;
  compensation = preliminary - sum - summand;
  sum = preliminary;
  n = y / max;
  summand = n * n - compensation;
  preliminary = sum + summand;
  compensation = preliminary - sum - summand;
  sum = preliminary;
  n = z / max;
  summand = n * n - compensation;
  preliminary = sum + summand;
  sum = preliminary;
  return Math.sqrt(sum) * max;
}

// packages/core/dist/files.js
var FILE_LIMITS = {
  /** The most a file passed this way may hold: 25 MB. */
  bytes: 25 * 1024 * 1024,
  /** The most characters in its name. */
  name: 120
};
var FILE_BATCH = { files: 200, bytes: 200 * 1024 * 1024, title: 120 };

// packages/core/dist/vr-way.js
var VR_CONFIRM = {
  /** The press that says yes can't be made sooner than this after the question is shown. */
  guardMs: 900,
  /** Nor later than this: the signer takes no answer after a minute. */
  withinMs: 6e4,
  /** The most lines of words one question carries; more are left off. */
  lines: 40,
  /** The most files a pick offers; more are left off. */
  files: 200,
  /** One line of BitLogin's words. */
  lineChars: 300,
  /** The most accounts an Allow offers to answer as; more are left off. */
  accounts: 12,
  /** An account's picture on an Allow: a PNG or JPEG sent whole, at most this many bytes... */
  pictureBytes: 24 * 1024,
  /** ...and at most this many pixels on a side (checked where it is drawn: a larger one isn't drawn). */
  picturePx: 96
};

// packages/core/dist/pass.js
var PASS_LIMITS = {
  defaultTtlSec: 4 * 3600,
  maxTtlSec: 12 * 3600,
  /** How far a reader's clock and a signer's may disagree. */
  skewSec: 120,
  nameChars: 48,
  /** The longest address a picture may have. */
  pictureChars: 300,
  /** The most a pass says about its holder, in their own words. */
  aboutChars: 280,
  /** A pass as JSON, as it travels between the members of a room. */
  chars: 4e3
};
var DEVICE_LIMITS = {
  /** The longest a grant may last: as BitLogin's own grants. */
  maxTtlSec: 30 * 86400,
  /** What a device is called, as the phone showed it. */
  labelChars: 64,
  /** The most devices one list of devices signed out names; more are passed over. */
  listed: 200,
  /** A grant as JSON, as it travels between the members of a room (`device:`, NSWP-06). */
  chars: 2e3
};

// packages/core/dist/message.js
var MESSAGE_LIMITS = {
  /** The most characters in one message as this library writes and shows it. */
  chars: 2e3,
  /** How far back a wrap's time may be moved, in seconds, so that a relay can't tell when it was sent. */
  backdateSec: 2 * 24 * 3600,
  /** No more than this many relays are taken from someone's list. */
  relays: 4
};

// packages/core/dist/spatial-comment.js
var DAY = 24 * 3600;

// packages/core/dist/comment-to-session.js
var COMMENT_BUILD = { chars: 1e3, relays: 3, world: 80, aheadS: 61 * 60 };

// packages/core/dist/file-hosts.js
var NOT_PUBLIC = /(^|\.)(local|localhost|internal|test|home\.arpa)$/;
function publicAddressProblem(url) {
  if (typeof url !== "string")
    return "address";
  let u;
  try {
    u = new URL(url);
  } catch {
    return "address";
  }
  if (u.protocol !== "https:" || u.username || u.password)
    return "address";
  const host = u.hostname.toLowerCase();
  if (host.endsWith(".") || host.startsWith("[") || /^\d+(\.\d+){3}$/.test(host) || !host.includes(".") || NOT_PUBLIC.test(host))
    return "name";
  if (u.port !== "")
    return "port";
  return null;
}
function hintProblem(hint, sha2562) {
  if (typeof hint !== "string" || /[?#]/.test(hint))
    return "address";
  const problem = publicAddressProblem(hint);
  if (problem === "address")
    return "address";
  const last = new URL(hint).pathname.split("/").pop() ?? "";
  if (!/^[0-9a-f]{64}$/.test(sha2562) || !new RegExp(`^${sha2562}(\\.[a-z0-9]{1,8})?$`, "i").test(last))
    return "not-hash";
  return problem;
}

// packages/core/dist/item-picture.js
var ITEM_THUMB_MOST = 2e5;
var ITEM_PICTURE_SIDE = 1024;
function pictureType(b) {
  if (b.length > 8 && b[0] === 137 && b[1] === 80 && b[2] === 78 && b[3] === 71)
    return "image/png";
  if (b.length > 3 && b[0] === 255 && b[1] === 216 && b[2] === 255)
    return "image/jpeg";
  if (b.length > 12 && String.fromCharCode(...b.subarray(0, 4)) === "RIFF" && String.fromCharCode(...b.subarray(8, 12)) === "WEBP")
    return "image/webp";
  return null;
}
function itemPictureSize(bytes) {
  const type = pictureType(bytes);
  const size = type && pictureSize(bytes);
  return size && size[0] > 0 && size[1] > 0 ? { type, width: size[0], height: size[1] } : null;
}

// packages/core/dist/selling-terms.js
var PLATFORM_TERMS_KIND = 30078;
var PLATFORM_TERMS_NAME = "bitunlock:platform-terms:v1";
var DELIVERY2 = "seller-unlock-service-v1";
var only2 = (tags, name) => {
  const found = tags.filter((t) => t[0] === name);
  return found.length === 1 ? found[0] : void 0;
};
var parts = (v) => typeof v === "string" && /^[1-9][0-9]{0,4}$/.test(v) && Number(v) < SHARE_LIMITS.whole ? Number(v) : null;
function readPlatformTerms(event, o = {}) {
  const no2 = (why) => ({ ok: false, why });
  const e = event;
  if (!e || typeof e !== "object" || e.kind !== PLATFORM_TERMS_KIND || !isHex64(e.pubkey) || !Array.isArray(e.tags) || !e.tags.every((t) => Array.isArray(t) && t.every((x) => typeof x === "string")))
    return no2("not-terms");
  if (only2(e.tags, "d")?.[1] !== PLATFORM_TERMS_NAME)
    return no2("not-terms");
  let signed = false;
  try {
    signed = verifyEvent({ ...e, tags: e.tags.map((t) => [...t]) });
  } catch {
    signed = false;
  }
  if (!signed)
    return no2("not-signed");
  if (only2(e.tags, "status")?.[1] === "withdrawn")
    return no2("withdrawn");
  const rate = parts(only2(e.tags, "br:platform-rate")?.[1]);
  const placeTag = only2(e.tags, "br:place-max");
  const placeMax = placeTag ? parts(placeTag[1]) : null;
  const policy = only2(e.tags, "br:unlock-policy")?.[1] ?? "";
  if (rate === null || placeTag && placeMax === null || !policy)
    return no2("not-terms");
  const service = (o.issuers ?? RECEIPT_ISSUERS).find((i) => i.pubkey === only2(e.tags, "br:unlock-service-pubkey")?.[1]);
  if (!service)
    return no2("unknown-service");
  return { ok: true, terms: { platform: e.pubkey, rate, placeMax, service, policy, eventId: typeof e.id === "string" ? e.id : "" } };
}
function saleFromTerms(terms, o) {
  if (!Number.isSafeInteger(o.sats) || o.sats < 1 || o.sats > 999999999999)
    return { ok: false, why: "not-a-price" };
  if (o.days !== void 0 && (!Number.isSafeInteger(o.days) || o.days < 1 || o.days > 36500))
    return { ok: false, why: "not-a-term" };
  let shop;
  if (o.shopPercent !== void 0) {
    const p = Math.round(o.shopPercent * 100);
    if (!Number.isFinite(o.shopPercent) || Math.abs(o.shopPercent * 100 - p) > 1e-9 || p < 1)
      return { ok: false, why: "not-a-shop" };
    if (terms.placeMax !== null && p > terms.placeMax)
      return { ok: false, why: "shop-over-terms" };
    shop = p;
  }
  if (terms.rate + (shop ?? 0) >= SHARE_LIMITS.whole)
    return { ok: false, why: "no-maker-share" };
  return {
    ok: true,
    sale: { sats: o.sats, ...o.days !== void 0 ? { term: o.days * 86400 } : {}, ...shop !== void 0 ? { shop } : {}, platform: terms.platform, rate: terms.rate, service: terms.service.service, servicePubkey: terms.service.pubkey, policy: terms.policy }
  };
}
function saleProblem(sale) {
  const s = sale;
  if (!s || typeof s !== "object" || Array.isArray(s))
    return "must be { sats, platform, rate, service, servicePubkey, policy }, as make-item --price writes it";
  if (!Number.isSafeInteger(s.sats) || s.sats < 1)
    return "sats must be a whole number of sats, 1 or more";
  if (s.term !== void 0 && (!Number.isSafeInteger(s.term) || s.term < 1 || s.term > 9999999999))
    return "term must be whole seconds";
  if (!isHex64(s.platform) || !isHex64(s.servicePubkey))
    return "platform and servicePubkey must be keys, 64 lowercase hex";
  if (!Number.isSafeInteger(s.rate) || s.rate < 1)
    return "rate must be the platform's parts in ten thousand";
  if (s.shop !== void 0 && (!Number.isSafeInteger(s.shop) || s.shop < 1))
    return "shop must be a shop's parts in ten thousand";
  if (s.rate + (s.shop ?? 0) >= SHARE_LIMITS.whole)
    return "leaves the maker nothing: the platform's and a shop's shares are the whole";
  if (typeof s.service !== "string" || !/^https:\/\/[^\s]{1,300}$/.test(s.service))
    return "service must be the selling service's https address";
  if (typeof s.policy !== "string" || !s.policy || /[\r\n]/.test(s.policy) || s.policy.length > 400)
    return "policy must be the service policy's coordinate";
  return null;
}
function thingForSaleTags(sale, maker) {
  if (saleProblem(sale) || !isHex64(maker))
    return [];
  return [
    ["price", String(sale.sats), "SAT"],
    ...sale.term !== void 0 ? [["nswp:term", String(sale.term)]] : [],
    ["br:status", "active"],
    ["br:delivery", DELIVERY2],
    ["br:delivery-mode", "access"],
    ["br:unlock-service", sale.service],
    ["br:unlock-service-pubkey", sale.servicePubkey],
    ["br:unlock-policy", sale.policy],
    ["br:claim-epoch", "1"],
    [PLATFORM_TAG, sale.platform],
    [SHARE_TAG, sale.platform, String(sale.rate), SHARE_WORDS.platform],
    ...sale.shop !== void 0 ? [[SHARE_TAG, SHARE_PLACE, String(sale.shop), SHARE_WORDS.shop]] : [],
    [SHARE_TAG, maker, String(SHARE_LIMITS.whole - sale.rate - (sale.shop ?? 0)), SHARE_WORDS.maker]
  ];
}
var PLATFORM_SALE_FEE = { bps: 100, leastSats: 1 };
function leastSalePrice(sale, fee = PLATFORM_SALE_FEE) {
  const maker = "f".repeat(64) === sale.platform ? "e".repeat(64) : "f".repeat(64);
  const shop = "d".repeat(64);
  const shares = [
    { to: sale.platform, parts: sale.rate, label: SHARE_WORDS.platform },
    ...sale.shop !== void 0 ? [{ to: SHARE_PLACE, parts: sale.shop, label: SHARE_WORDS.shop }] : [],
    { to: maker, parts: SHARE_LIMITS.whole - sale.rate - (sale.shop ?? 0), label: SHARE_WORDS.maker }
  ];
  for (let p = 1; p <= 1e6; p++) {
    const charge = Math.max(Math.floor(p * fee.bps / 1e4), fee.leastSats);
    const split = splitPrice(p, shares, sale.platform, { author: maker, charge, ...sale.shop !== void 0 ? { place: shop } : {} });
    if (split.ok)
      return p;
  }
  return Infinity;
}
var percent = (n) => `${Number((n / 100).toFixed(2))}%`;
function saleWords(sale) {
  const sats = `${sale.sats.toLocaleString("en-US")} sat${sale.sats === 1 ? "" : "s"}`;
  const days = sale.term === void 0 ? "" : ` for ${Number((sale.term / 86400).toFixed(2))} day${sale.term === 86400 ? "" : "s"}`;
  const keep = SHARE_LIMITS.whole - sale.rate - (sale.shop ?? 0);
  return `for sale through ${sale.platform.slice(0, 4)}\u2026, ${sats}${days}: you keep ${percent(keep)}${sale.shop !== void 0 ? `, a shop that sells it ${percent(sale.shop)}` : ""}`;
}

// packages/core/dist/item.js
var ITEM_LIMITS = {
  title: 60,
  summary: 280,
  /** No side of an item is longer than this, in metres. A file that is larger is scaled down to fit. */
  metres: 4,
  /** How many shapes its hit box may be made of, and how many moments may have an animation. */
  colliders: 8,
  clips: 16,
  /** The longest an address may be. */
  url: 300,
  /** How many sounds of its own it may name, and how many things it may send out. */
  sounds: 12,
  sends: 4,
  /** The most letters on one of its buttons. */
  label: 16,
  /** How many of its colours a holder may choose. */
  tints: 4,
  /** The longest a trail behind a thing sent out may be, in seconds of its flight. */
  trail: 0.6,
  /**
   * How it is held (`grip`, `carry`, `muzzle`; protocol/17-items.md, "Where it is held from"): at most two grips, a
   * point at most this far outside its box, and a grip's palm and fingers at least this many degrees apart.
   */
  grips: 2,
  gripReach: 0.1,
  gripApart: 30
};
var HEX2 = /^#[0-9a-f]{6}$/;
var PLAIN = /^[a-z][a-z0-9-]{0,23}$/;
var ITEM_CLOSES = ["wrap", "pinch", "flat"];
var ITEM_CARRIES = ["side", "level", "front", "aimed", "shoulder"];
var ITEM_BEHAVIORS = ["holdable", "sittable", "touchable", "readable", "wearable"];
var HAT_BUDGET = {
  bytes: 1e5,
  triangles: 800,
  meshes: 8,
  materials: ITEM_LIMITS.tints,
  texture: 0,
  joints: 0,
  morphs: 0
};
var ITEM_FITS = ["place", "head", "back", "hand-left", "hand-right", "side"];
var ITEM_MOMENTS = ["idle", "touch", "held", "move", "use", "reload", "reloaded", "empty", "away", "rounds"];
var ROUNDS_LIMITS = { count: 99, reload: [0.1, 10], every: [0.05, 5] };
var SEND_FLIGHT_LIMITS = { speed: 40, stick: 10, spread: 0.1, lift: 0.5 };
var flightOk = (key, n) => typeof n === "number" && Number.isFinite(n) && (key === "speed" ? n > 0 && n <= SEND_FLIGHT_LIMITS.speed : key === "lift" ? Math.abs(n) <= SEND_FLIGHT_LIMITS.lift : n >= 0 && n <= SEND_FLIGHT_LIMITS[key]);
var FLIGHT_KEYS = ["speed", "stick", "spread", "lift"];
var SEND_BULLET_LIMITS = { speed: 1e3, slows: [1e-3, 1], lift: 0.05, spread: 0.1 };
var BULLET_KEYS = ["speed", "slows", "lift", "spread"];
var bulletOk = (b) => {
  if (!b || typeof b !== "object" || Array.isArray(b))
    return false;
  const n = b;
  if (!BULLET_KEYS.every((k) => typeof n[k] === "number" && Number.isFinite(n[k])))
    return false;
  const { speed, slows, lift, spread } = b;
  const most = SEND_BULLET_LIMITS;
  return speed > 0 && speed <= most.speed && slows >= most.slows[0] && slows <= most.slows[1] && Math.abs(lift) <= most.lift && spread >= 0 && spread <= most.spread;
};
var saidBullet = (b) => BULLET_KEYS.map((k) => String(Math.round(b[k] * 1e5) / 1e5)).join(",");
var readBullet = (text2) => {
  const [speed, slows, lift, spread, ...more] = text2.split(",").map((x) => x === "" ? NaN : Number(x));
  const b = { speed, slows, lift, spread };
  return !more.length && bulletOk(b) ? b : null;
};
var roundsInRange = (n, [lo, hi]) => typeof n === "number" && Number.isFinite(n) && n >= lo && n <= hi;
var roundsOk = (r) => Number.isInteger(r.count) && r.count >= 1 && r.count <= ROUNDS_LIMITS.count && (r.reload === void 0 || roundsInRange(r.reload, ROUNDS_LIMITS.reload)) && (r.every === void 0 || roundsInRange(r.every, ROUNDS_LIMITS.every));
var NAME2 = /^[a-z0-9][a-z0-9-]{0,63}$/;
var CLIP = /^[\w .-]{1,64}$/;
var ROUNDS_CLIP = /^[\w .-]{0,63}#[\w .-]{0,63}$/;
var clipOk = (moment, name) => moment === "rounds" ? ROUNDS_CLIP.test(name) && name.length <= 64 : CLIP.test(name);
function cleanFile(url, sha2562) {
  if (typeof url !== "string" || url.length > ITEM_LIMITS.url || !isHex64(sha2562))
    return null;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || u.username || u.password)
      return null;
    return { url: u.href, sha256: sha2562 };
  } catch {
    return null;
  }
}
var numbers = (text2, n) => {
  if (typeof text2 !== "string")
    return null;
  const parts2 = text2.trim().split(/\s+/).map(Number);
  return parts2.length === n && parts2.every((x) => Number.isFinite(x) && Math.abs(x) <= 100) ? parts2 : null;
};
var within2 = (n) => n > 0 && n <= ITEM_LIMITS.metres;
var said = (xs) => xs.map((x) => String(Math.round(x * 1e3) / 1e3)).join(" ");
function colliderTag(c) {
  if (!c.centre.every((x) => Number.isFinite(x) && Math.abs(x) <= ITEM_LIMITS.metres))
    return null;
  if (c.shape === "box")
    return c.size.every(within2) ? ["collider", "box", said(c.centre), said(c.size)] : null;
  if (c.shape === "sphere")
    return within2(c.radius) ? ["collider", "sphere", said(c.centre), said([c.radius])] : null;
  return within2(c.radius) && within2(c.height) ? ["collider", "capsule", said(c.centre), said([c.radius]), said([c.height])] : null;
}
function readCollider(t) {
  const centre = numbers(t[2], 3);
  if (!centre || !centre.every((x) => Math.abs(x) <= ITEM_LIMITS.metres))
    return null;
  if (t[1] === "box") {
    const size = numbers(t[3], 3);
    return size && size.every(within2) ? { shape: "box", centre, size } : null;
  }
  const radius = numbers(t[3], 1)?.[0];
  if (radius === void 0 || !within2(radius))
    return null;
  if (t[1] === "sphere")
    return { shape: "sphere", centre, radius };
  const height = numbers(t[4], 1)?.[0];
  return t[1] === "capsule" && height !== void 0 && within2(height) ? { shape: "capsule", centre, radius, height } : null;
}
function readAim(t) {
  const at = numbers(t?.[1], 3);
  const zoom = Number(t?.[2]);
  return at && at.every((x) => Math.abs(x) <= ITEM_LIMITS.metres) && zoom > 0 && zoom <= 1 ? { at, zoom } : null;
}
function itemBox(item) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const c of item.colliders) {
    const half = c.shape === "box" ? [c.size[0] / 2, c.size[1] / 2, c.size[2] / 2] : c.shape === "sphere" ? [c.radius, c.radius, c.radius] : [c.radius, c.height / 2, c.radius];
    for (let i = 0; i < 3; i++) {
      min[i] = Math.min(min[i], c.centre[i] - half[i]);
      max[i] = Math.max(max[i], c.centre[i] + half[i]);
    }
  }
  if (!Number.isFinite(min[0])) {
    const [w, h, d] = item.size;
    return { min: [-w / 2, 0, -d / 2], max: [w / 2, h, d / 2] };
  }
  return { min, max };
}
var itemPoint = (point) => Array.isArray(point) && point.length === 3 && point.every((x) => typeof x === "number" && Number.isFinite(x) && Math.abs(x) <= ITEM_LIMITS.metres);
var nearItemBox = (p, box) => p.every((x, i) => x >= box.min[i] - ITEM_LIMITS.gripReach - 1e-9 && x <= box.max[i] + ITEM_LIMITS.gripReach + 1e-9);
var gripLength = (way) => hypot3(way[0], way[1], way[2]);
var gripsApart = (a, b) => {
  const la = gripLength(a);
  const lb = gripLength(b);
  if (la < 1e-6 || lb < 1e-6)
    return false;
  const cos = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (la * lb);
  return Math.abs(cos) <= Math.cos(ITEM_LIMITS.gripApart * Math.PI / 180) + 1e-9;
};
function gripOk(g, box) {
  return itemPoint(g.at) && itemPoint(g.palm) && itemPoint(g.fingers) && nearItemBox(g.at, box) && gripsApart(g.palm, g.fingers) && (g.closed === void 0 || typeof g.closed === "number" && g.closed >= 0 && g.closed <= 1) && (g.trigger === void 0 || itemPoint(g.trigger) && nearItemBox(g.trigger, box));
}
function gripTag(g) {
  return ["grip", said(g.at), said(g.palm), said(g.fingers), g.close, ...g.closed === void 0 ? [] : [`closed=${said([g.closed])}`], ...g.trigger === void 0 ? [] : [`trigger=${said(g.trigger)}`]];
}
function readGrip(t, box) {
  const at = numbers(t[1], 3);
  const palm = numbers(t[2], 3);
  const fingers = numbers(t[3], 3);
  if (!at || !palm || !fingers)
    return null;
  const grip = { at, palm, fingers, close: ITEM_CLOSES.includes(t[4] ?? "") ? t[4] : "wrap" };
  for (const word of t.slice(5)) {
    const eq = word.indexOf("=");
    const key = eq > 0 ? word.slice(0, eq) : word;
    const value = eq > 0 ? word.slice(eq + 1) : "";
    if (key === "closed") {
      const n = numbers(value, 1)?.[0];
      if (n === void 0)
        return null;
      grip.closed = n;
    } else if (key === "trigger") {
      const p = numbers(value, 3);
      if (!p)
        return null;
      grip.trigger = p;
    }
  }
  return gripOk(grip, box) ? grip : null;
}
var mainGripFirst = (grips) => grips.length === 2 && grips[0].at[0] < grips[1].at[0] ? [grips[1], grips[0]] : grips;
var SEND_MOMENTS = ["lands", "drops", "strikes", "tells"];
function readSend(t) {
  const model = t[3] === "glb" ? cleanFile(t[2], t[4]) : null;
  const size = numbers(t[5], 3);
  if (typeof t[1] !== "string" || !PLAIN.test(t[1]) || !model || !size || !size.every(within2))
    return null;
  const send = { name: t[1], model, size };
  for (const word of t.slice(6)) {
    const [moment, sound] = word.split("=");
    if (SEND_MOMENTS.includes(moment ?? "") && sound && PLAIN.test(sound))
      send[moment] = sound;
    if (moment === "trail") {
      const seconds = Number(sound);
      if (seconds > 0 && seconds <= ITEM_LIMITS.trail)
        send.trail = seconds;
    }
    const key = FLIGHT_KEYS.find((k) => k === moment);
    if (key && sound !== void 0 && sound !== "" && flightOk(key, Number(sound)))
      send[key] = Number(sound);
    const bullet = moment === "bullet" && sound ? readBullet(sound) : null;
    if (bullet)
      send.bullet = bullet;
  }
  return send;
}
var TRYING_MAKER = "0".repeat(64);
function fileProblem(file) {
  if (!file || typeof file !== "object")
    return "must be { url, sha256 }: where the file is, and its SHA-256";
  const { url, sha256: sha2562 } = file;
  if (typeof url !== "string" || !url)
    return "has no url";
  if (url.length > ITEM_LIMITS.url)
    return `has a url longer than ${ITEM_LIMITS.url} characters`;
  let u;
  try {
    u = new URL(url);
  } catch {
    return `has a url that isn't an address (${JSON.stringify(url.slice(0, 60))})`;
  }
  if (u.protocol !== "https:")
    return "must be at an https address, so that any world can fetch it";
  if (u.username || u.password)
    return "has a name or password in its url";
  if (!isHex64(sha2562))
    return "needs its sha256: 64 lower-case hex characters, the hash of the file's bytes";
  return null;
}
var isPoint = (p) => itemPoint(p);
var isSize = (v) => Array.isArray(v) && v.length === 3 && v.every((x) => typeof x === "number" && within2(x));
var isObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);
var SIDES = `three numbers, width, height and depth in metres, each more than 0 and at most ${ITEM_LIMITS.metres}`;
function itemProblems(input) {
  const errors = [];
  const warnings = [];
  const bad = (path, code, message) => void errors.push({ code, path, message: `${path} ${message}` });
  const warn = (path, code, message) => void warnings.push({ code, path, message: `${path} ${message}` });
  if (!isObject(input))
    return bad("item", "not-an-item", "must be an object: { d, title, model, size, \u2026 }"), { errors, warnings };
  const o = input;
  const cut = (path, text2, chars) => {
    if (typeof text2 === "string" && cleanLine(text2, chars) !== text2.replace(/\s+/g, " ").trim())
      warn(path, "cut", `is cut to ${chars} characters, one line, nothing unseen`);
  };
  const list = (path, v, most) => {
    if (v === void 0)
      return [];
    if (!Array.isArray(v))
      return bad(path, "not-a-list", "must be a list"), [];
    if (v.length > most)
      warn(path, "too-many", `has ${v.length}, and only the first ${most} are read`);
    return v.slice(0, most);
  };
  const object = (path, v) => {
    if (v === void 0)
      return {};
    if (!isObject(v))
      return bad(path, "not-an-object", "must be an object"), {};
    return v;
  };
  if (typeof o.d !== "string" || !NAME2.test(o.d))
    bad("d", "name", "is its name among its maker's items: lower-case letters, digits and hyphens, at most 64, starting with a letter or digit");
  if (!cleanLine(o.title, ITEM_LIMITS.title))
    bad("title", "title", "is what it is called, and it has none");
  else
    cut("title", o.title, ITEM_LIMITS.title);
  if (o.summary !== void 0 && typeof o.summary !== "string")
    warn("summary", "not-words", "isn't words, and is left out");
  else
    cut("summary", o.summary, ITEM_LIMITS.summary);
  const modelWhy2 = fileProblem(o.model);
  if (modelWhy2)
    bad("model", "file", modelWhy2);
  if (o.thumb !== void 0) {
    const why = fileProblem(o.thumb);
    if (why)
      bad("thumb", "file", why);
  }
  const sized = isSize(o.size);
  if (!sized)
    bad("size", "size", `is its box: ${SIDES}`);
  list("colliders", o.colliders, ITEM_LIMITS.colliders).forEach((c, i) => {
    const at = `colliders[${i}]`;
    const ok = isObject(c) && isPoint(c.centre) && (c.shape === "box" ? isSize(c.size) : c.shape === "sphere" ? typeof c.radius === "number" && within2(c.radius) : c.shape === "capsule" && typeof c.radius === "number" && within2(c.radius) && typeof c.height === "number" && within2(c.height));
    if (!ok)
      bad(at, "collider", `must be a box (centre, size), a sphere (centre, radius) or a capsule (centre, radius, height), every number in metres within ${ITEM_LIMITS.metres}`);
  });
  const clips = object("clips", o.clips);
  for (const [moment, clip] of Object.entries(clips)) {
    if (!ITEM_MOMENTS.includes(moment))
      warn(`clips.${moment}`, "unknown", `isn't a moment (${ITEM_MOMENTS.join(", ")}), and is left out`);
    else if (typeof clip !== "string" || !clipOk(moment, clip))
      bad(`clips.${moment}`, "clip", moment === "rounds" ? "names an animation with one # for how many are left, at most 64 characters" : "names an animation in its model: letters, digits, spaces, dots, hyphens and _, at most 64");
  }
  for (const [path, v, known] of [
    ["behaviors", o.behaviors, ITEM_BEHAVIORS],
    ["fits", o.fits, ITEM_FITS]
  ]) {
    list(path, v, Infinity).forEach((b, i) => {
      if (!known.includes(b))
        warn(`${path}[${i}]`, "unknown", `${JSON.stringify(b)} isn't one a reader knows (${known.join(", ")}), and is left out`);
    });
  }
  if (o.use !== void 0 && o.use !== "anyone" && o.use !== "granted")
    warn("use", "unknown", "is anyone or granted; anything else is read as anyone");
  if (o.guests !== void 0 && typeof o.guests !== "boolean")
    warn("guests", "unknown", "is false, or left out; anything else is read as left out");
  if (o.script !== void 0) {
    const why = fileProblem(o.script);
    if (why)
      bad("script", "file", why);
  }
  const soundsGiven = object("sounds", o.sounds);
  const soundNames = Object.keys(soundsGiven);
  if (soundNames.length > ITEM_LIMITS.sounds)
    warn("sounds", "too-many", `has ${soundNames.length}, and only the first ${ITEM_LIMITS.sounds} are read`);
  for (const name of soundNames.slice(0, ITEM_LIMITS.sounds)) {
    if (!PLAIN.test(name))
      bad(`sounds.${name}`, "plain-name", "is named by a short plain word: a lower-case letter, then letters, digits and hyphens, at most 24");
    const why = fileProblem(soundsGiven[name]);
    if (why)
      bad(`sounds.${name}`, "file", why);
  }
  const sendsGiven = list("sends", o.sends, ITEM_LIMITS.sends);
  sendsGiven.forEach((x, i) => {
    const at = `sends[${i}]`;
    if (!isObject(x))
      return bad(at, "send", "must be { name, model, size, \u2026 }");
    if (typeof x.name !== "string" || !PLAIN.test(x.name))
      bad(`${at}.name`, "plain-name", "is a short plain word: a lower-case letter, then letters, digits and hyphens, at most 24");
    const why = fileProblem(x.model);
    if (why)
      bad(`${at}.model`, "file", why);
    if (!isSize(x.size))
      bad(`${at}.size`, "size", `is its box: ${SIDES}`);
    for (const m of SEND_MOMENTS)
      if (x[m] !== void 0 && (typeof x[m] !== "string" || !PLAIN.test(x[m])))
        bad(`${at}.${m}`, "plain-name", "names one of its own sounds by its plain word");
    if (x.trail !== void 0 && !(typeof x.trail === "number" && x.trail > 0 && x.trail <= ITEM_LIMITS.trail))
      bad(`${at}.trail`, "range", `is seconds of its flight, more than 0 and at most ${ITEM_LIMITS.trail}`);
    for (const k of FLIGHT_KEYS)
      if (x[k] !== void 0 && !flightOk(k, x[k]))
        bad(`${at}.${k}`, "range", k === "speed" ? `is metres a second, more than 0 and at most ${SEND_FLIGHT_LIMITS.speed}` : k === "lift" ? `is radians, from -${SEND_FLIGHT_LIMITS.lift} to ${SEND_FLIGHT_LIMITS.lift}` : `is from 0 to ${SEND_FLIGHT_LIMITS[k]}`);
    if (x.bullet !== void 0 && !bulletOk(x.bullet))
      bad(`${at}.bullet`, "bullet", `is { speed: up to ${SEND_BULLET_LIMITS.speed} m/s, slows: ${SEND_BULLET_LIMITS.slows[0]} to ${SEND_BULLET_LIMITS.slows[1]}, lift: -${SEND_BULLET_LIMITS.lift} to ${SEND_BULLET_LIMITS.lift} radians, spread: 0 to ${SEND_BULLET_LIMITS.spread} radians }, all four`);
  });
  const sentNames = new Set(Array.isArray(o.sends) ? o.sends.map((x) => isObject(x) ? x.name : void 0) : []);
  const roundsOf = /* @__PURE__ */ new Set();
  list("rounds", o.rounds, Infinity).forEach((r, i) => {
    const at = `rounds[${i}]`;
    if (!isObject(r))
      return bad(at, "rounds", "must be { of, count, reload?, every? }");
    if (!sentNames.has(r.of))
      bad(`${at}.of`, "rounds-of", "names one of the things it sends (sends[].name)");
    else if (roundsOf.has(r.of))
      bad(`${at}.of`, "rounds-twice", "says rounds for a thing it already has rounds for: one each at most");
    roundsOf.add(r.of);
    if (!roundsOk(r))
      bad(at, "range", `holds 1 to ${ROUNDS_LIMITS.count}, with a reload of ${ROUNDS_LIMITS.reload[0]} to ${ROUNDS_LIMITS.reload[1]} s and at least ${ROUNDS_LIMITS.every[0]} to ${ROUNDS_LIMITS.every[1]} s between two`);
  });
  const plays = object("plays", o.plays);
  for (const [moment, sound] of Object.entries(plays)) {
    if (moment === "rounds" || !ITEM_MOMENTS.includes(moment)) {
      warn(`plays.${moment}`, "unknown", "isn't a moment a sound goes with, and is left out");
      continue;
    }
    if (typeof sound !== "string" || !PLAIN.test(sound) || !isObject(soundsGiven) || soundsGiven[sound] === void 0)
      bad(`plays.${moment}`, "sound", "names one of its own sounds (sounds) by its plain word");
  }
  list("effects", o.effects, ITEM_LIMITS.sends).forEach((e, i) => {
    if (!isObject(e) || typeof e.of !== "string" || !PLAIN.test(e.of) || e.state !== "health" || !Number.isInteger(e.take) || e.take < 1 || e.take > 5)
      bad(`effects[${i}]`, "effect", 'is { of: a thing it sends, state: "health", take: 1 to 5 }');
  });
  const does = object("does", o.does);
  for (const press of ["use", "second"])
    cut(`does.${press}`, does[press], ITEM_LIMITS.label);
  if (o.aim !== void 0) {
    const a = o.aim;
    if (!isObject(a) || !isPoint(a.at) || typeof a.zoom !== "number" || !(a.zoom > 0 && a.zoom <= 1))
      bad("aim", "aim", `is { at: a point within ${ITEM_LIMITS.metres} m, zoom: more than 0 and at most 1 }`);
  }
  list("tints", o.tints, ITEM_LIMITS.tints).forEach((t, i) => {
    if (!isObject(t) || typeof t.slot !== "string" || !PLAIN.test(t.slot) || !cleanLine(t.label, ITEM_LIMITS.label) || typeof t.color !== "string" || !HEX2.test(t.color))
      bad(`tints[${i}]`, "tint", 'is { slot: a plain word, label: a few words, color: "#rrggbb" }');
  });
  if (o.grips !== void 0 || o.carry !== void 0 || o.muzzle !== void 0) {
    const colliders = Array.isArray(o.colliders) ? o.colliders : [];
    const box = sized && !errors.some((e) => e.path.startsWith("colliders")) ? itemBox({ size: o.size, colliders: colliders.slice(0, ITEM_LIMITS.colliders) }) : null;
    if (o.grips !== void 0) {
      if (!Array.isArray(o.grips) || o.grips.length < 1 || o.grips.length > ITEM_LIMITS.grips)
        bad("grips", "grips", `is one grip, or two`);
      else
        o.grips.forEach((g, i) => {
          if (!isObject(g) || !ITEM_CLOSES.includes(g.close) || !box || !gripOk(g, box))
            bad(`grips[${i}]`, "grip", `is { at, palm, fingers, close: ${ITEM_CLOSES.join(" | ")} }, at most ${ITEM_LIMITS.gripReach} m outside its box, its palm and fingers at least ${ITEM_LIMITS.gripApart}\xB0 apart`);
        });
    }
    if (o.carry !== void 0 && !ITEM_CARRIES.includes(o.carry))
      bad("carry", "carry", `is one of ${ITEM_CARRIES.join(", ")}`);
    if (o.muzzle !== void 0 && !(isPoint(o.muzzle) && box && nearItemBox(o.muzzle, box) && sendsGiven.length > 0))
      bad("muzzle", "muzzle", `is a point at most ${ITEM_LIMITS.gripReach} m outside its box, on an item that sends something`);
  }
  cut("license", o.license, 40);
  if (o.sale !== void 0) {
    const why = saleProblem(o.sale);
    if (why)
      bad("sale", "not-a-sale", why);
  }
  return { errors, warnings };
}
function buildItem(o) {
  if (itemProblems(o).errors.length)
    return null;
  const title = cleanLine(o.title, ITEM_LIMITS.title);
  const model = cleanFile(o.model?.url, o.model?.sha256);
  if (typeof o.d !== "string" || !NAME2.test(o.d) || !title || !model || !Array.isArray(o.size) || o.size.length !== 3 || !o.size.every(within2))
    return null;
  const tags = [
    ["d", o.d],
    ["title", title]
  ];
  const summary = cleanLine(o.summary ?? "", ITEM_LIMITS.summary);
  if (summary)
    tags.push(["summary", summary]);
  tags.push(["model", model.url, "glb", model.sha256]);
  if (o.thumb) {
    const thumb = cleanFile(o.thumb.url, o.thumb.sha256);
    if (!thumb)
      return null;
    tags.push(["thumb", thumb.url, thumb.sha256]);
  }
  tags.push(["size", said(o.size)]);
  for (const c of (o.colliders ?? []).slice(0, ITEM_LIMITS.colliders)) {
    const tag = colliderTag(c);
    if (!tag)
      return null;
    tags.push(tag);
  }
  for (const moment of ITEM_MOMENTS) {
    const clip = o.clips?.[moment];
    if (clip === void 0)
      continue;
    if (!clipOk(moment, clip))
      return null;
    tags.push(["clip", moment, clip]);
  }
  for (const b of ITEM_BEHAVIORS)
    if (o.behaviors?.includes(b))
      tags.push(["behavior", b]);
  const fits = ITEM_FITS.filter((f) => o.fits?.includes(f));
  if (fits.length)
    tags.push(["fits", ...fits]);
  if (o.use === "granted")
    tags.push(["use", "granted"]);
  if (o.guests === false)
    tags.push(["guests", "no"]);
  if (o.script) {
    const script = cleanFile(o.script.url, o.script.sha256);
    if (!script)
      return null;
    tags.push(["script", script.url, script.sha256]);
  }
  for (const [name, file] of Object.entries(o.sounds ?? {}).slice(0, ITEM_LIMITS.sounds)) {
    const sound = cleanFile(file?.url, file?.sha256);
    if (!PLAIN.test(name) || !sound)
      return null;
    tags.push(["sound", name, sound.url, sound.sha256]);
  }
  for (const s of (o.sends ?? []).slice(0, ITEM_LIMITS.sends)) {
    const model2 = cleanFile(s?.model?.url, s?.model?.sha256);
    if (!s || !PLAIN.test(s.name) || !model2 || !Array.isArray(s.size) || s.size.length !== 3 || !s.size.every(within2))
      return null;
    const when = SEND_MOMENTS.filter((m) => s[m] !== void 0);
    if (when.some((m) => !PLAIN.test(s[m])))
      return null;
    if (s.trail !== void 0 && !(typeof s.trail === "number" && s.trail > 0 && s.trail <= ITEM_LIMITS.trail))
      return null;
    if (FLIGHT_KEYS.some((k) => s[k] !== void 0 && !flightOk(k, s[k])))
      return null;
    if (s.bullet !== void 0 && !bulletOk(s.bullet))
      return null;
    tags.push(["sends", s.name, model2.url, "glb", model2.sha256, said(s.size), ...when.map((m) => `${m}=${s[m]}`), ...s.trail === void 0 ? [] : [`trail=${said([s.trail])}`], ...FLIGHT_KEYS.filter((k) => s[k] !== void 0).map((k) => `${k}=${said([s[k]])}`), ...s.bullet === void 0 ? [] : [`bullet=${saidBullet(s.bullet)}`]]);
  }
  const sentNames = new Set((o.sends ?? []).map((x) => x.name));
  const roundsOf = /* @__PURE__ */ new Set();
  for (const r of o.rounds ?? []) {
    if (!r || !sentNames.has(r.of) || roundsOf.has(r.of) || !roundsOk(r))
      return null;
    roundsOf.add(r.of);
    tags.push(["rounds", r.of, String(r.count), ...r.reload === void 0 ? [] : [`reload=${said([r.reload])}`], ...r.every === void 0 ? [] : [`every=${said([r.every])}`]]);
  }
  for (const moment of ITEM_MOMENTS) {
    if (moment === "rounds")
      continue;
    const sound = o.plays?.[moment];
    if (sound === void 0)
      continue;
    if (!PLAIN.test(sound) || !o.sounds?.[sound])
      return null;
    tags.push(["plays", moment, sound]);
  }
  for (const e of (o.effects ?? []).slice(0, ITEM_LIMITS.sends)) {
    if (!e || !PLAIN.test(e.of) || e.state !== "health" || !Number.isInteger(e.take) || e.take < 1 || e.take > 5)
      return null;
    tags.push(["effect", e.of, e.state, String(-e.take)]);
  }
  for (const press of ["use", "second"]) {
    const label = cleanLine(o.does?.[press] ?? "", ITEM_LIMITS.label);
    if (label)
      tags.push(["does", press, label]);
  }
  if (o.aim) {
    const ok = Array.isArray(o.aim.at) && o.aim.at.length === 3 && o.aim.at.every((x) => Number.isFinite(x) && Math.abs(x) <= ITEM_LIMITS.metres) && typeof o.aim.zoom === "number" && o.aim.zoom > 0 && o.aim.zoom <= 1;
    if (!ok)
      return null;
    tags.push(["aim", said(o.aim.at), said([o.aim.zoom])]);
  }
  for (const t of (o.tints ?? []).slice(0, ITEM_LIMITS.tints)) {
    const label = cleanLine(t?.label ?? "", ITEM_LIMITS.label);
    if (!t || !PLAIN.test(t.slot) || !label || !HEX2.test(t.color))
      return null;
    tags.push(["tint", t.slot, label, t.color]);
  }
  if (o.grips !== void 0 || o.carry !== void 0 || o.muzzle !== void 0) {
    const box = itemBox({ size: o.size, colliders: o.colliders ?? [] });
    if (o.grips !== void 0 && (!Array.isArray(o.grips) || o.grips.length < 1 || o.grips.length > ITEM_LIMITS.grips || !o.grips.every((g) => g && ITEM_CLOSES.includes(g.close) && gripOk(g, box))))
      return null;
    if (o.carry !== void 0 && !ITEM_CARRIES.includes(o.carry))
      return null;
    if (o.muzzle !== void 0 && !(itemPoint(o.muzzle) && nearItemBox(o.muzzle, box) && (o.sends?.length ?? 0) > 0))
      return null;
    for (const g of o.grips ?? [])
      tags.push(gripTag(g));
    if (o.carry)
      tags.push(["carry", o.carry]);
    if (o.muzzle)
      tags.push(["muzzle", said(o.muzzle)]);
  }
  const license = cleanLine(o.license ?? "", 40);
  if (license)
    tags.push(["license", license]);
  if (o.sale !== void 0) {
    const sold = isHex64(o.maker) ? thingForSaleTags(o.sale, o.maker) : [];
    if (!sold.length)
      return null;
    tags.push(...sold);
  }
  tags.push(["alt", `Item: ${title}`]);
  return { kind: ITEM_KIND, created_at: Math.floor(o.now), tags, content: "" };
}
function parseItem(event) {
  if (!event || event.kind !== ITEM_KIND || !isHex64(event.pubkey) || !Array.isArray(event.tags))
    return null;
  const tag = (name) => getTags(event, name)[0];
  const d = tag("d")?.[1];
  const title = cleanLine(tag("title")?.[1], ITEM_LIMITS.title);
  const m = tag("model");
  const model = m && m[2] === "glb" ? cleanFile(m[1], m[3]) : null;
  const size = numbers(tag("size")?.[1], 3);
  if (typeof d !== "string" || !NAME2.test(d) || !title || !model || !size || !size.every(within2))
    return null;
  const th = tag("thumb");
  const sc = tag("script");
  const clips = {};
  for (const t of getTags(event, "clip").slice(0, ITEM_LIMITS.clips)) {
    if (ITEM_MOMENTS.includes(t[1] ?? "") && clipOk(t[1], t[2] ?? ""))
      clips[t[1]] = t[2];
  }
  const behaviors = ITEM_BEHAVIORS.filter((b) => getTags(event, "behavior").some((t) => t[1] === b));
  const fitsTag = tag("fits")?.slice(1) ?? [];
  const colliders = getTags(event, "collider").slice(0, ITEM_LIMITS.colliders).map(readCollider).filter((c) => c !== null);
  const sends = getTags(event, "sends").slice(0, ITEM_LIMITS.sends).map(readSend).filter((s) => s !== null);
  const itemSounds = Object.fromEntries(getTags(event, "sound").slice(0, ITEM_LIMITS.sounds).map((t) => [t[1], cleanFile(t[2], t[3])]).filter((s) => typeof s[0] === "string" && PLAIN.test(s[0]) && s[1] !== null));
  const rounds = [];
  for (const t of getTags(event, "rounds").slice(0, ITEM_LIMITS.sends)) {
    const r = { of: t[1] ?? "", count: Number(t[2]) };
    for (const word of t.slice(3)) {
      const [key, value] = word.split("=");
      if (key === "reload" || key === "every")
        r[key] = Number(value);
    }
    if (sends.some((x) => x.name === r.of) && !rounds.some((x) => x.of === r.of) && roundsOk(r))
      rounds.push(r);
  }
  const plays = {};
  for (const t of getTags(event, "plays").slice(0, ITEM_MOMENTS.length)) {
    const moment = t[1];
    if (ITEM_MOMENTS.includes(moment) && moment !== "rounds" && typeof t[2] === "string" && itemSounds[t[2]] && !plays[moment])
      plays[moment] = t[2];
  }
  const box = itemBox({ size, colliders });
  const grips = mainGripFirst(getTags(event, "grip").slice(0, ITEM_LIMITS.grips).map((t) => readGrip(t, box)).filter((g) => g !== null));
  const carryWord = tag("carry")?.[1];
  const muzzle = numbers(tag("muzzle")?.[1], 3);
  return {
    maker: event.pubkey,
    id: `${ITEM_KIND}:${event.pubkey}:${d}`,
    d,
    title,
    summary: cleanLine(tag("summary")?.[1], ITEM_LIMITS.summary),
    model,
    thumb: th ? cleanFile(th[1], th[2]) : null,
    size,
    colliders,
    clips,
    behaviors,
    fits: ITEM_FITS.filter((f) => fitsTag.includes(f)),
    use: tag("use")?.[1] === "granted" ? "granted" : "anyone",
    // Only exactly "no" keeps guests from it: a word that can't be read shuts nobody out.
    guests: tag("guests")?.[1] !== "no",
    // Named, and run by nothing yet: where it runs, and what it may ask for, is protocol/17-items.md.
    script: sc ? cleanFile(sc[1], sc[2]) : null,
    sounds: itemSounds,
    sends,
    rounds,
    plays,
    effects: getTags(event, "effect").slice(0, ITEM_LIMITS.sends).map((t) => {
      const take = -Number(t[3]);
      return typeof t[1] === "string" && PLAIN.test(t[1]) && t[2] === "health" && Number.isInteger(take) && take >= 1 && take <= 5 ? { of: t[1], state: "health", take } : null;
    }).filter((e) => e !== null),
    does: Object.fromEntries(getTags(event, "does").filter((t) => t[1] === "use" || t[1] === "second").map((t) => [t[1], cleanLine(t[2], ITEM_LIMITS.label)]).filter((d2) => d2[1])),
    aim: readAim(tag("aim")),
    tints: getTags(event, "tint").slice(0, ITEM_LIMITS.tints).map((t) => ({ slot: t[1] ?? "", label: cleanLine(t[2], ITEM_LIMITS.label), color: t[3] ?? "" })).filter((t, i, all) => PLAIN.test(t.slot) && t.label !== "" && HEX2.test(t.color) && all.findIndex((x) => x.slot === t.slot) === i),
    grips,
    carry: ITEM_CARRIES.includes(carryWord ?? "") ? carryWord : null,
    muzzle: muzzle && itemPoint(muzzle) && nearItemBox(muzzle, box) && sends.length > 0 ? muzzle : null,
    license: cleanLine(tag("license")?.[1], 40),
    at: Number.isInteger(event.created_at) ? event.created_at : 0
  };
}

// packages/core/dist/held.js
var HELD_ONE_HAND = 0.35;
var HELD_CLOSED = { wrap: 0.6, trigger: 0.48, cupped: 0.5, pinch: 1, flat: 1 };
var HANG_ABOVE = 0.05;
var heldMm = (n) => Math.round(n * 1e3) / 1e3;
var closedOf = (g) => g.closed ?? (g.trigger ? HELD_CLOSED.trigger : HELD_CLOSED[g.close]);
function howHeld(item) {
  const { min, max } = itemBox(item);
  const cx = (min[0] + max[0]) / 2;
  const cz = (min[2] + max[2]) / 2;
  const width = max[0] - min[0];
  const height = max[1] - min[1];
  const length = max[2] - min[2];
  const sends = (item.sends?.length ?? 0) > 0;
  const saidMuzzle = sends ? item.muzzle ?? null : null;
  const muzzle = sends ? saidMuzzle ?? [heldMm(cx), heldMm(min[1] + height * 0.7), heldMm(min[2])] : null;
  const saidGrips = (item.grips ?? []).slice(0, 2);
  if (saidGrips.length) {
    const grips = saidGrips.map((g) => ({ ...g, closed: closedOf(g) }));
    const carry = item.carry ?? (item.aim ? "aimed" : grips.length === 2 ? "front" : "side");
    return { grips, carry, muzzle, guessed: !item.carry || sends && !saidMuzzle };
  }
  if (item.aim) {
    const long = length > 0.45;
    const gz = long ? cz + length / 2 - length * 0.3 : cz + length / 2 - Math.min(0.06, length * 0.2);
    const main2 = {
      at: [heldMm(cx), heldMm(min[1] + height * 0.25), heldMm(gz)],
      palm: [-1, 0, 0],
      fingers: [0, -0.35, -1],
      close: "wrap",
      closed: HELD_CLOSED.trigger,
      trigger: [heldMm(cx), heldMm(min[1] + height * 0.45), heldMm(gz - Math.min(0.07, length * 0.2))]
    };
    const support = long ? { at: [heldMm(cx), heldMm(min[1] + height * 0.3), heldMm(gz - Math.min(0.3, length * 0.35))], palm: [0, 1, 0], fingers: [1, 0.25, 0], close: "flat", closed: HELD_CLOSED.cupped } : { at: [heldMm(cx), heldMm(min[1] - 0.01), heldMm(gz - 5e-3)], palm: [0, 1, 0], fingers: [1, 0.25, 0], close: "flat", closed: HELD_CLOSED.cupped };
    return { grips: [main2, support], carry: item.carry ?? "aimed", muzzle, guessed: true };
  }
  if (Math.max(width, length) > HELD_ONE_HAND) {
    const under = (x) => ({ at: [heldMm(x), heldMm(min[1]), heldMm(cz + length * 0.3)], palm: [0, 1, 0], fingers: [0, 0, -1], close: "flat", closed: HELD_CLOSED.flat });
    return { grips: [under(cx + width * 0.32), under(cx - width * 0.32)], carry: item.carry ?? "front", muzzle, guessed: true };
  }
  return {
    grips: [{ at: [heldMm(cx), heldMm(max[1] + HANG_ABOVE), heldMm(cz)], palm: [-1, 0, 0], fingers: [0, -1, 0], close: "wrap", closed: HELD_CLOSED.wrap }],
    carry: item.carry ?? "side",
    muzzle,
    guessed: true
  };
}

// packages/core/dist/play.js
var PLAY_LIMITS = {
  /** The fastest anything may be sent out, in metres a second. */
  speed: 40,
  /** The longest a thing may stay stuck where it landed, in seconds. */
  stick: 10,
  /** The most a thing's aim may be thrown off at random, in radians either way: about six degrees. */
  spread: 0.1,
  /** The longest a thing may fly before it is gone, in seconds. */
  life: 5,
  /** How far from the middle of a world anything may be said to start, in metres. */
  far: 1e4,
  /** How many things one person may send out: a burst, and then so many a second. */
  burst: 8,
  perSecond: 6,
  /**
   * How many of anyone's things are flown or left lying at once, by default: safe on a headset in a full room. The
   * oldest go first. A world may raise it by its own code, to `flownTop` at most; and no one sender, a visitor or a
   * world's own body, has more than `flownEach` of them at once.
   */
  flown: 48,
  flownEach: 12,
  flownTop: 192,
  /** How long a hit may wait for the person hit to say so, in seconds, before the thing drops off them. */
  agree: 0.6,
  /** The most an item's own words may be: its counter. */
  words: 24
};
var ITEM_ASKS = {
  /** Play one of its own sounds, by name. */
  play: { burst: 6, perSecond: 6 },
  /** Play one of its own animations, by name. */
  clip: { burst: 8, perSecond: 8 },
  /** Send out one of the things it has described. */
  send: { burst: PLAY_LIMITS.burst, perSecond: PLAY_LIMITS.perSecond },
  /** Show its own words: a counter. */
  show: { burst: 8, perSecond: 8 },
  /** Begin a reload, where its note says how many it holds (`rounds`): the kit keeps the count. */
  reload: { burst: 2, perSecond: 2 }
};
var ITEM_EVENTS = ["held", "away", "use", "second", "tick", "sent", "empty", "reloading", "reloaded"];
var SCRIPT_LIMITS = { bytes: 64e3, silentMs: 3e3 };

// packages/core/dist/make-item.js
var MADE_KINDS = ["held", "placed", "worn"];
var LONGEST_SIDE = 4;
function modelWhy(why, budget = MODEL_BUDGET) {
  switch (why) {
    case "not-glb":
      return "it isn't a binary glTF (.glb). Export it as one: in Godot, Scene \u2192 Export As \u2192 glTF 2.0, with the .glb ending; in Blender, File \u2192 Export \u2192 glTF 2.0, Format: glTF Binary";
    case "too-big":
      return `it is over ${budget.bytes / 1e6} MB`;
    case "outside":
      return "it names a file outside itself (a buffer or a picture at an address). Export it with everything packed inside";
    case "needs-more":
      return "it needs something a plain reader doesn't have (a compression such as Draco or Meshopt, or a picture that isn't PNG, JPEG or WebP). Export it without";
    case "over-budget":
      return `it is over the budget every world counts a carried model against: ${budget.triangles} triangles, ${budget.meshes} meshes, ${budget.materials} materials, pictures ${budget.texture} on a side`;
    case "unreadable":
      return "its contents couldn't be read";
  }
}
function overHatLimits(bytes, count) {
  const over = [];
  if (bytes > HAT_BUDGET.bytes)
    over.push(`${Math.ceil(bytes / 1e3)} KB of ${HAT_BUDGET.bytes / 1e3} KB at most`);
  if (count.triangles > HAT_BUDGET.triangles)
    over.push(`${count.triangles.toLocaleString("en")} triangles of ${HAT_BUDGET.triangles} at most`);
  if (count.meshes > HAT_BUDGET.meshes)
    over.push(`${count.meshes} parts of ${HAT_BUDGET.meshes} at most`);
  if (count.materials > HAT_BUDGET.materials)
    over.push(`${count.materials} materials of ${HAT_BUDGET.materials} at most`);
  if (count.texture > HAT_BUDGET.texture)
    over.push("a picture, which a hat may not have");
  if (count.joints > HAT_BUDGET.joints)
    over.push("a skeleton, which a hat may not have");
  if (count.morphs > HAT_BUDGET.morphs)
    over.push("shapes that morph, which a hat may not have");
  return over.join(", ") || "more than a hat may have";
}
var CARRIED_AS = {
  side: "hanging from one hand as by a handle on its top",
  aimed: "round a handle under its back, the other hand cupped under it, aimed",
  front: "in two flat hands under it, before the chest",
  level: "upright before the body",
  shoulder: "at the shoulder"
};
function heldGuessed(item) {
  if (!(item.behaviors.includes("holdable") || item.fits.includes("hand-left") || item.fits.includes("hand-right")))
    return null;
  const how = howHeld(item);
  if (!how.guessed)
    return null;
  const parts2 = [];
  if (!item.grips.length)
    parts2.push(`says no grip: held by a guess, ${CARRIED_AS[how.carry]}`);
  else if (!item.carry)
    parts2.push(`says no carry: carried by a guess, ${CARRIED_AS[how.carry]}`);
  if (item.sends.length && !item.muzzle)
    parts2.push("says no muzzle: what it sends leaves from the middle of its front");
  return `${item.title} ${parts2.join("; ")}. Add \`grip\` and \`carry\` (protocol/17-items.md, "Where it is held from") where it is held otherwise.`;
}
function nameFromTitle(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64).replace(/-+$/, "");
}
var EXT = { "model/gltf-binary": "glb", "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "text/javascript": "js" };
function itemWithFiles(made, files) {
  const { d, title, summary, ...rest } = made;
  return { d, title, ...summary !== void 0 ? { summary } : {}, model: files.model, ...files.thumb ? { thumb: files.thumb } : {}, ...rest, ...files.script ? { script: files.script } : {} };
}
function filesAt(host, files) {
  const base = host.endsWith("/") ? host : `${host}/`;
  const at = (f) => ({ url: `${base}${f.sha256}.${EXT[f.type] ?? "bin"}`, sha256: f.sha256 });
  return { model: at(files.model), ...files.thumb ? { thumb: at(files.thumb) } : {}, ...files.script ? { script: at(files.script) } : {} };
}
function makeItem(glb, o) {
  const kind = o.kind ?? "held";
  const no2 = (why, words) => ({ ok: false, why, words });
  const read = readGlb(glb);
  if (!read.ok)
    return no2(read.why, `It can't be an item's model: ${modelWhy(read.why)}.`);
  const measured = measureGlb(glb);
  if (!measured)
    return no2("no-shape", "It can't be an item's model: it has no shape to measure.");
  if (measured.size.some((side) => side > LONGEST_SIDE))
    return no2("too-large", `It is ${measured.size.join(" \xD7 ")} metres, and no side of an item may be longer than ${LONGEST_SIDE}. Scale it down where you made it: one unit is one metre.`);
  if (kind === "worn" && !readGlb(glb, HAT_BUDGET).ok)
    return no2("over-hat", `It can't be worn: it has ${overHatLimits(glb.length, measured.count)}.`);
  let thumb;
  if (o.thumb) {
    const size = itemPictureSize(o.thumb.bytes);
    const type = size?.type;
    if (!size || !type || o.thumb.type && o.thumb.type !== type)
      return no2("thumb", "Its picture isn't a PNG, JPEG or WebP.");
    if (o.thumb.bytes.length > ITEM_THUMB_MOST)
      return no2("thumb", `Its picture is ${Math.ceil(o.thumb.bytes.length / 1e3)} KB, and a world fetches ${ITEM_THUMB_MOST / 1e3} KB at most of one.`);
    if (size.width > ITEM_PICTURE_SIDE || size.height > ITEM_PICTURE_SIDE)
      return no2("thumb", `Its picture is ${size.width} \xD7 ${size.height} pixels, and a world shows one of ${ITEM_PICTURE_SIDE} at most along either side.`);
    thumb = { bytes: o.thumb.bytes, sha256: bytesToHex(sha256(o.thumb.bytes)), type };
  }
  let script;
  if (o.script !== void 0) {
    if (kind !== "held")
      return no2("script", `A script runs only while its item is held, and a ${kind} thing is never in a hand: make it held, or leave the script out.`);
    const bytes = typeof o.script === "string" ? new TextEncoder().encode(o.script) : o.script;
    let text2 = "";
    try {
      text2 = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      return no2("script", "Its script isn't text (UTF-8).");
    }
    if (!text2.trim())
      return no2("script", "Its script is empty.");
    if (bytes.length > SCRIPT_LIMITS.bytes)
      return no2("script", `Its script is ${Math.ceil(bytes.length / 1e3)} KB, and a world fetches ${SCRIPT_LIMITS.bytes / 1e3} KB at most of one.`);
    script = { bytes, sha256: bytesToHex(sha256(bytes)), type: "text/javascript" };
  }
  const model = { bytes: glb, sha256: bytesToHex(sha256(glb)), type: "model/gltf-binary" };
  const [w, h, depth] = measured.size;
  const summary = o.summary?.trim();
  const item = {
    d: o.d ?? (nameFromTitle(o.title) || `item-${model.sha256.slice(0, 8)}`),
    title: o.title,
    ...summary ? { summary } : {},
    size: measured.size,
    ...kind === "worn" ? {} : { colliders: [{ shape: "box", centre: [0, Math.round(h / 2 * 1e3) / 1e3, 0], size: [w, h, depth] }] },
    ...o.clips && Object.keys(o.clips).length ? { clips: o.clips } : {},
    behaviors: kind === "held" ? ["holdable"] : kind === "worn" ? ["wearable"] : [],
    fits: kind === "held" ? ["place", "hand-left", "hand-right"] : kind === "worn" ? ["head"] : ["place"],
    ...measured.tints.length ? { tints: measured.tints.map((t) => ({ slot: t.slot, label: t.slot[0].toUpperCase() + t.slot.slice(1), color: t.color })) } : {}
  };
  if (!item.behaviors.length)
    delete item.behaviors;
  const files = { model, ...thumb ? { thumb } : {}, ...script ? { script } : {} };
  const whole = itemWithFiles(item, filesAt("https://files.invalid/", files));
  const problem = itemProblems(whole).errors[0];
  const built = problem ? null : buildItem({ ...whole, now: 0 });
  if (!built)
    return no2("item", problem ? `That doesn't make an item: ${problem.message}.` : "That doesn't make an item.");
  const notes = [];
  const guessed = heldGuessed(parseItem({ ...built, pubkey: "0".repeat(64), id: "0".repeat(64), sig: "0".repeat(128) }));
  if (guessed)
    notes.push(guessed);
  return { ok: true, item, files, size: measured.size, count: measured.count, notes };
}

// packages/core/dist/make-look.js
var LOOK_ASK_PARTS = [...LOOK_COLORS, ...Object.keys(LOOK_PARTS), "eye", "chest"];

// packages/core/dist/signing.js
var SIGN_LIMITS = {
  /** The longest a note's content may be, in characters. */
  contentChars: 8e3,
  tags: 60,
  tagItems: 8,
  tagChars: 400,
  /** How long an unlocked signer stays unlocked for a world, at most. Closing the world's page ends it sooner. */
  grantSec: 4 * 3600,
  /** No more than this many notes for one world in `perMs`: the pace of a person, not of a script. */
  burst: 3,
  perMs: 6e4,
  /** And no more than this many in an hour. */
  hourly: 20,
  /**
   * A pass is counted apart from notes, so signing in doesn't use up a post: no more than this many passes for
   * one world in `perMs`, and in an hour. A reader asks once per sign-in and once when a pass runs out.
   */
  passBurst: 2,
  passHourly: 10
};

// packages/core/dist/menu.js
var MENU_LIMITS = {
  /**
   * Tabs in one description: 16 (was 12 until 2026-11-25, when BitPortal's room, with a guest's tabs, had 14 and lost
   * two without a word). Past it, the rest are left out, and said in the console (`readMenuWorld`).
   */
  sections: 16,
  /** Rows in one tab. */
  rows: 60,
  /** Rows in all. */
  allRows: 200,
  /** Characters in a row's label, and in any other short line. */
  label: 120,
  /** Pixels a side, for a picture. */
  picture: 256,
  /** Bytes of description, as JSON, without its pictures. */
  bytes: 65536,
  /** Tabs of its own a world may add. */
  ownTabs: 2,
  /** Rows in `hand`: what is in the visitor's hand does on its first and second press. */
  hand: 2,
  /** Characters in words shown for a moment. */
  say: 200,
  /** Characters in the rest of them, shown only when the visitor presses More beside them (`more`). */
  sayMore: 300,
  /** Characters of text a `copy` row carries. */
  copy: 2e3,
  /** Characters typed into a `field` row. */
  field: 500,
  /** Characters in the world's name. */
  title: 80,
  /** Characters in a tab's note, and in what a card says at length. */
  note: 400,
  /** Bytes in a file the visitor chose for a `file` row: 64 MB. */
  file: 64 * 1024 * 1024,
  /** Characters in that file's own name. A longer name is left out, and the file goes without one. */
  fileName: 255,
  /** Bytes in a picture or a clip a world hands up to be saved: 64 MB. */
  save: 64 * 1024 * 1024,
  /** How many a world may hand up in answer to one press. */
  saves: 12,
  /** Pixels, for any number in what a client says its menu covers of a world's view, and in a world's `buttons`. */
  covers: 8192,
  /** Boxes in a world's `buttons`: the buttons it draws over its view, which a client's lines keep clear of. */
  buttons: 8,
  /** Characters in a message of a conversation a client lends a world (`clientTab.letters`): a session's 8,000. */
  letter: 8e3,
  /** Lines of that conversation, the newest: older ones stay with the client. */
  letterLines: 60,
  /** Reports in a client's answer with its fault log, and characters in all of it as JSON. */
  logParts: 3,
  log: 65536
};
var UNSEEN_BUT_LINES = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/;
var UNSEEN_BUT_LINES_ALL = new RegExp(UNSEEN_BUT_LINES.source, "g");

// packages/core/dist/item-box.js
var WORKER_HEAD = `"use strict";
const __on = Object.create(null);
let __timers = [];
let __now = 0;
const __ask = (name, args) => postMessage({ t: "ask", name, args });
const item = Object.freeze({
  on(event, fn) { if (typeof fn === "function") __on[String(event)] = fn; },
  play(name) { __ask("play", [String(name)]); },
  clip(name) { __ask("clip", [String(name)]); },
  send(name, how) { __ask("send", [String(name), { speed: Number(how && how.speed), stick: Number(how && how.stick), lift: Number(how && how.lift), spread: Number(how && how.spread) }]); },
  show(text) { __ask("show", [String(text)]); },
  reload() { __ask("reload", []); },
  after(ms, fn) { if (typeof fn === "function" && __timers.length < 32) __timers.push({ at: __now + Math.max(0, Number(ms) || 0), fn }); },
});
const __run = (fn, arg) => { try { fn(arg); } catch (err) { postMessage({ t: "error", text: String(err).slice(0, 200) }); } };
onmessage = (e) => {
  const m = e.data;
  if (!m || m.t !== "event") return;
  if (m.name === "tick") {
    __now = Number(m.arg) || 0;
    const due = __timers.filter((x) => x.at <= __now);
    __timers = __timers.filter((x) => x.at > __now);
    for (const x of due) __run(x.fn);
  }
  if (__on[m.name]) __run(__on[m.name], m.arg);
  postMessage({ t: "beat", n: m.n });
};
try {
(function (item, self, globalThis, postMessage, onmessage, navigator, location, fetch, XMLHttpRequest, WebSocket, EventSource, BroadcastChannel, indexedDB, caches, importScripts, Worker, close) {
`;
var WORKER_TAIL = `
})(item);
postMessage({ t: "started" });
} catch (err) { postMessage({ t: "error", text: String(err).slice(0, 200) }); }
`;
var ITEM_BOX_HTML = `<!doctype html>
<meta charset="utf-8">
<title>An item's locked box</title>
<script>
"use strict";
(() => {
  const EVENTS = ${JSON.stringify(ITEM_EVENTS)};
  const SILENT = ${SCRIPT_LIMITS.silentMs};
  const MOST = ${SCRIPT_LIMITS.bytes};
  const HEAD = ${JSON.stringify(WORKER_HEAD)};
  const TAIL = ${JSON.stringify(WORKER_TAIL)};
  let worker = null;
  let sent = 0;
  let answered = 0;
  // When the script last answered anything, or last had nothing to answer. It is ended only if something has been
  // waiting on it since then for too long: a busy device, with one thing always on its way in, is not a hung script.
  let lastWord = 0;
  // Seen silent once already. A page that was itself held up for a moment finds the script's answers waiting for
  // it when it comes back: so silence has to be seen twice, with a turn between for those answers to be read.
  let suspect = false;
  const up = (m) => parent.postMessage(Object.assign({ nswpItemBox: 1 }, m), "*");
  const stop = (why) => {
    if (!worker) return;
    worker.terminate();
    worker = null;
    up({ t: "stopped", why });
  };
  const start = (script) => {
    stop("replaced");
    if (typeof script !== "string" || script.length > MOST) return up({ t: "stopped", why: "too long" });
    try {
      worker = new Worker(URL.createObjectURL(new Blob([HEAD, script, TAIL], { type: "text/javascript" })));
    } catch (err) {
      return up({ t: "stopped", why: "no worker" });
    }
    sent = answered = 0;
    suspect = false;
    lastWord = performance.now();
    worker.onmessage = (e) => {
      const m = e.data;
      if (!m) return;
      if (m.t === "beat") { answered = Math.max(answered, Number(m.n) || 0); lastWord = performance.now(); suspect = false; }
      else if (m.t === "ask") up({ t: "ask", name: String(m.name), args: m.args });
      else if (m.t === "started") up({ t: "started" });
      else if (m.t === "error") up({ t: "error", text: String(m.text).slice(0, 200) });
    };
    worker.onerror = (e) => { up({ t: "error", text: String(e && e.message).slice(0, 200) }); stop("failed"); };
  };
  addEventListener("message", (e) => {
    if (e.source !== parent) return;
    const m = e.data;
    if (!m || m.nswpItemBox !== 1) return;
    if (m.t === "run") start(m.script);
    else if (m.t === "stop") stop("asked");
    else if (m.t === "event" && worker && EVENTS.includes(m.name)) {
      if (answered >= sent) lastWord = performance.now();
      sent += 1;
      worker.postMessage({ t: "event", name: m.name, arg: m.arg, n: sent });
    }
  });
  // A script that has stopped answering is ended: it can hang nothing but itself.
  setInterval(() => {
    if (!worker || sent <= answered || performance.now() - lastWord <= SILENT) return void (suspect = false);
    if (suspect) stop("silent");
    else suspect = true;
  }, 300);
  up({ t: "ready" });
})();
</script>
`;

// packages/core/dist/list.js
var LIST_LIMITS = { worlds: 200, titleChars: 200, descriptionChars: 1e3, ahead: 600 };
function buildListEvent(l) {
  const tags = [["d", l.d], ["title", l.title]];
  if (l.description)
    tags.push(["description", l.description]);
  for (const w of l.worlds)
    tags.push(["a", w]);
  tags.push(["alt", `A list of spatial worlds: ${l.title}`]);
  return { kind: CURATION_SET_KIND, created_at: l.createdAt ?? nowSeconds(), tags, content: "" };
}
function parseListEvent(input, opts = {}) {
  const c = new Collector();
  if (typeof input !== "object" || input === null) {
    c.error("not_an_event", "", "Expected a Nostr event object.");
    return c.result(null);
  }
  const e = input;
  if (e.kind !== CURATION_SET_KIND)
    c.error("wrong_kind", "kind", `Expected kind ${CURATION_SET_KIND}, got ${String(e.kind)}.`);
  if (!Array.isArray(e.tags) || !e.tags.every((t) => Array.isArray(t) && t.every((x) => typeof x === "string"))) {
    c.error("invalid_tags", "tags", "tags must be an array of string arrays.");
    return c.result(null);
  }
  if (!Number.isInteger(e.created_at))
    c.error("invalid_created_at", "created_at", "created_at must be an integer.");
  if (opts.requireSigned && !hasEventShape(input))
    c.error("not_signed", "", "Expected a signed event with id, pubkey and sig.");
  const pubkey = isHex64(e.pubkey) ? e.pubkey : void 0;
  if (e.pubkey !== void 0 && !pubkey)
    c.error("invalid_pubkey", "pubkey", "pubkey must be 64 lowercase hex characters.");
  const tags = e.tags;
  const d = getTagValue({ tags }, "d");
  if (d === void 0)
    c.error("missing_tag", "tags.d", "A list needs a d tag.");
  else if (d.length > LIMITS.maxIdLength)
    c.error("value_too_long", "tags.d", `d must be at most ${LIMITS.maxIdLength} characters.`);
  let title = getTagValue({ tags }, "title") ?? "";
  if (title.length > LIST_LIMITS.titleChars) {
    c.warn("value_too_long", "tags.title", "The title is cut short.");
    title = title.slice(0, LIST_LIMITS.titleChars);
  }
  let description = getTagValue({ tags }, "description") ?? "";
  if (description.length > LIST_LIMITS.descriptionChars) {
    c.warn("value_too_long", "tags.description", "The description is cut short.");
    description = description.slice(0, LIST_LIMITS.descriptionChars);
  }
  const worlds2 = [];
  let over = false;
  for (const t of getTags({ tags }, "a")) {
    const parsed = t[1] ? parseCoordinate(t[1]) : null;
    if (!parsed || parsed.kind !== WORLD_KIND || parsed.identifier === "")
      continue;
    const id = coordinate(parsed);
    if (worlds2.includes(id))
      continue;
    if (worlds2.length === LIST_LIMITS.worlds) {
      over = true;
      break;
    }
    worlds2.push(id);
  }
  if (over)
    c.warn("too_many_worlds", "tags.a", `Only the first ${LIST_LIMITS.worlds} worlds on a list are read.`);
  const list = { d: d ?? "", title: title || (d ?? ""), description, worlds: worlds2, createdAt: Number.isInteger(e.created_at) ? e.created_at : 0 };
  if (pubkey) {
    list.pubkey = pubkey;
    if (d !== void 0)
      list.coordinate = coordinate({ kind: CURATION_SET_KIND, pubkey, identifier: d });
  }
  return c.result(list);
}

// packages/core/dist/bridge.js
var WORLD_GRANT_LIMITS = {
  defaultTtlSec: 8 * 3600,
  maxTtlSec: 12 * 3600
};

// packages/core/dist/fresh.js
function servedFresh(cacheControl) {
  if (typeof cacheControl !== "string" || !cacheControl.trim())
    return false;
  const said2 = /* @__PURE__ */ new Map();
  for (const part of cacheControl.toLowerCase().split(",")) {
    const [name, value = ""] = part.trim().split("=");
    if (name)
      said2.set(name.trim(), value.trim().replace(/^"|"$/g, ""));
  }
  if (said2.has("no-store") || said2.has("no-cache"))
    return true;
  const age = said2.get("max-age");
  return age !== void 0 && /^\d+$/.test(age) && Number(age) === 0;
}

// packages/core/dist/performance.js
var PERFORMANCE_FORMAT = "nswp-performance/0.1";
var PERFORMANCE_FORMAT_FIRST = "nswp-agents/performance/0.1";
var PERFORMANCE_SECONDS_MOST = 4 * 3600;
var num3 = (v) => typeof v === "number" && Number.isFinite(v);
var str = (v) => typeof v === "string";
var KNOWN = {
  performance: ["format", "work", "seconds", "timeline", "parts"],
  part: ["id", "label", "kind", "sound", "performers", "dynamics"],
  performer: ["id", "notes", "syllables", "seed", "stem", "rests"],
  syllable: ["text", "vowel", "start", "end", "wordEnd", "phraseEnd", "stress"]
};
function parsePerformance(input) {
  const c = new Collector();
  if (!isPlainObject(input)) {
    c.error("performance_not_object", "", "A performance is a JSON object.");
    return c.result(null);
  }
  const unknown = (o, known, path) => {
    for (const k of Object.keys(o))
      if (!known.includes(k))
        c.warn("field_unknown", path ? `${path}.${k}` : k, `"${k}" is not a field of a performance this version knows; it is left as it is.`);
  };
  unknown(input, KNOWN.performance, "");
  const format = input.format;
  if (format === PERFORMANCE_FORMAT_FIRST)
    c.warn("format_first_name", "format", `"${PERFORMANCE_FORMAT_FIRST}" is this format's first name: say "${PERFORMANCE_FORMAT}".`);
  else if (format !== PERFORMANCE_FORMAT)
    c.error("format_unknown", "format", `A performance says "format": "${PERFORMANCE_FORMAT}".`);
  const seconds = input.seconds;
  if (!num3(seconds) || seconds <= 0 || seconds > PERFORMANCE_SECONDS_MOST)
    c.error("seconds_invalid", "seconds", "Its length is a number of seconds, more than 0 and at most four hours.");
  const w = isPlainObject(input.work) ? input.work : {};
  const credits = Array.isArray(w.credits) ? w.credits.filter(isPlainObject).map((x) => ({ role: str(x.role) ? x.role : "", title: str(x.title) ? x.title : "", license: str(x.license) ? x.license : "" })) : [];
  const work = { id: str(w.id) ? w.id : "", title: str(w.title) ? w.title : "", composer: str(w.composer) ? w.composer : "", credits };
  const tl = isPlainObject(input.timeline) ? input.timeline : null;
  const tempo = tl && Array.isArray(tl.tempo) ? tl.tempo.filter((x) => Array.isArray(x) && x.length === 3 && x.every(num3) && x[2] > 0) : [];
  const barStarts = tl && Array.isArray(tl.barStarts) ? tl.barStarts.filter(num3) : [];
  const beatsIn = tl && Array.isArray(tl.barBeats) ? tl.barBeats : null;
  const barBeats = beatsIn && beatsIn.length === barStarts.length && beatsIn.every((b) => num3(b) && b > 0) && barStarts.every((x, i) => i === 0 || x > barStarts[i - 1]) ? beatsIn : null;
  const metered = tl !== null && num3(tl.beatsPerBar) && tl.beatsPerBar > 0;
  if (!tl || !tempo.length || beatsIn !== null && !barBeats || !metered && !(tl.beatsPerBar === null && barBeats))
    c.error("timeline_invalid", "timeline", "A timeline gives its bars' starts, at least one tempo: [beat, second, secondsPerBeat], and beatsPerBar; or, with no fixed bar length, beatsPerBar null and barBeats, the beats in each bar, one to each start, each more than 0.");
  const timeline = { beatsPerBar: metered ? tl.beatsPerBar : tl?.beatsPerBar === null ? null : 0, barStarts, ...barBeats ? { barBeats } : {}, tempo };
  const partsIn = Array.isArray(input.parts) ? input.parts : [];
  if (!partsIn.length)
    c.error("parts_missing", "parts", "A performance has at least one part.");
  const ids = /* @__PURE__ */ new Set();
  const parts2 = partsIn.map((p, i) => {
    const pp = `parts.${i}`;
    const o = isPlainObject(p) ? p : {};
    unknown(o, KNOWN.part, pp);
    if (!str(o.id) || !o.id)
      c.error("part_id_missing", `${pp}.id`, "Each part has an id.");
    const kind = o.kind === "singer" || o.kind === "instrument" ? o.kind : null;
    if (!kind)
      c.error("part_kind_invalid", `${pp}.kind`, `A part's kind is "singer" or "instrument".`);
    const performers = (Array.isArray(o.performers) ? o.performers : []).map((f, j) => {
      const fp = `${pp}.performers.${j}`;
      const fo = isPlainObject(f) ? f : {};
      unknown(fo, KNOWN.performer, fp);
      const id = str(fo.id) ? fo.id : "";
      if (ids.has(id))
        c.error("performer_id_duplicate", `${fp}.id`, `"${id}" performs twice: each performer's id is its own in the work.`);
      ids.add(id);
      const notes = [];
      let last = -Infinity;
      for (const [k, n] of (Array.isArray(fo.notes) ? fo.notes : []).entries()) {
        const ok = Array.isArray(n) && n.length === 3 && num3(n[0]) && num3(n[1]) && num3(n[2]) && n[1] > 0 && Number.isInteger(n[2]) && n[2] >= 0 && n[2] <= 127 && n[0] >= last - 1e-6;
        if (!ok) {
          c.error("note_invalid", `${fp}.notes.${k}`, "A note is [start, length, pitch]: in order of start, a length more than 0, a pitch 0 to 127 (a singer's notes one after another).");
          break;
        }
        notes.push([n[0], n[1], n[2]]);
        last = kind === "singer" ? n[0] + n[1] : n[0];
      }
      const syllables = [];
      const sylIn = Array.isArray(fo.syllables) ? fo.syllables : [];
      if (kind === "instrument" && sylIn.length)
        c.error("instrument_syllables", `${fp}.syllables`, "An instrument sings no words: its syllables are empty.");
      let sylLast = -Infinity;
      for (const [k, s] of sylIn.entries()) {
        const sp = `${fp}.syllables.${k}`;
        const so = isPlainObject(s) ? s : {};
        unknown(so, KNOWN.syllable, sp);
        if (!str(so.text) || !str(so.vowel) || !num3(so.start) || !num3(so.end) || so.end < so.start || so.start < sylLast - 1e-6) {
          c.error("syllable_invalid", sp, "A syllable has its text and vowel, and a start and an end in order, each after the last.");
          break;
        }
        sylLast = so.start;
        const stress = so.stress === void 0 ? void 0 : so.stress === 0 || so.stress === 1 || so.stress === 2 ? so.stress : (c.warn("stress_invalid", `${sp}.stress`, "A stress is 0, 1 or 2: read as none."), 0);
        syllables.push({ text: so.text, vowel: so.vowel, start: so.start, end: so.end, wordEnd: so.wordEnd === true, phraseEnd: so.phraseEnd === true, ...stress !== void 0 ? { stress } : {} });
      }
      const seed = num3(fo.seed) ? fo.seed : void 0;
      const stem = isPlainObject(fo.stem) && str(fo.stem.file) && str(fo.stem.sha256) ? { file: fo.stem.file, sha256: fo.stem.sha256 } : void 0;
      if (fo.rests !== void 0 && fo.rests !== true)
        c.warn("rests_invalid", `${fp}.rests`, 'A performer that rests the whole work says "rests": true: read as not resting.');
      const rests = fo.rests === true;
      if (rests && Array.isArray(fo.notes) && fo.notes.length)
        c.error("rests_with_notes", `${fp}.rests`, "A performer that rests the whole work has no notes.");
      return { id, notes, syllables, ...seed !== void 0 ? { seed } : {}, ...stem ? { stem } : {}, ...rests ? { rests: true } : {} };
    });
    let dynamics;
    if (o.dynamics !== void 0) {
      dynamics = [];
      let t = -Infinity;
      for (const [k, d] of (Array.isArray(o.dynamics) ? o.dynamics : []).entries()) {
        if (!Array.isArray(d) || d.length !== 2 || !num3(d[0]) || !num3(d[1]) || d[1] < 0 || d[1] > 1 || d[0] < t) {
          c.warn("dynamics_invalid", `${pp}.dynamics.${k}`, "A dynamics point is [second, level], in order, the level 0 to 1: this one is dropped.");
          continue;
        }
        t = d[0];
        dynamics.push([d[0], d[1]]);
      }
    }
    return { id: str(o.id) ? o.id : "", label: str(o.label) ? o.label : "", kind: kind ?? "singer", sound: str(o.sound) ? o.sound : "", performers, ...dynamics ? { dynamics } : {} };
  });
  return c.result({ format: PERFORMANCE_FORMAT, work, seconds: num3(seconds) ? seconds : 0, timeline, parts: parts2 });
}
function unheardPerformers(perf) {
  const out = [];
  for (const part of perf.parts) {
    for (const f of part.performers) {
      if (f.rests)
        continue;
      if (!f.notes.length)
        out.push({ part: part.id, performer: f.id, why: "no_notes" });
      else if (part.kind === "singer" && !f.syllables.length)
        out.push({ part: part.id, performer: f.id, why: "no_syllables" });
    }
  }
  return out;
}

// packages/core/dist/cast.js
var own = (sound) => sound;
var kindOf = (p) => p.kind === "instrument" ? "player" : "singer";
function castOf(parts2, instrumentOf = own) {
  return parts2.flatMap((p) => p.kind === "instrument" ? p.performers[0] ? [{ kind: "player", part: p.id, instrument: instrumentOf(p.sound) }] : [] : p.performers.map(() => ({ kind: "singer", part: p.id })));
}
function castMisfits(places, next, instrumentOf = own) {
  const held = /* @__PURE__ */ new Map();
  for (const s of places)
    held.set(`${s.kind}:${s.part}`, [...held.get(`${s.kind}:${s.part}`) ?? [], s]);
  const said2 = [];
  for (const p of next.parts) {
    const kind = kindOf(p);
    const have = held.get(`${kind}:${p.id}`) ?? [];
    const want = kind === "player" ? Math.min(1, p.performers.length) : p.performers.length;
    if (want > have.length)
      said2.push(`${p.label} (${p.id}) has ${want} ${kind === "player" ? "player" : want === 1 ? "singer" : "singers"} in ${next.work.title}, and this choir has ${have.length === 0 ? "no place" : `places for ${have.length}`}`);
    else if (kind === "player" && want && have[0].instrument !== instrumentOf(p.sound))
      said2.push(`${p.label} (${p.id}) plays ${instrumentOf(p.sound)} in ${next.work.title}, and this choir's ${p.id} is a ${have[0].instrument}`);
  }
  return said2;
}

// packages/core/dist/webm-pieces.js
var MADE_PART_FIRST_PIECE_S = 10;
var MADE_PART_MOST_PIECES = 24;
var SEGMENT = 408125543;
var INFO = 357149030;
var CLUSTER = 524531317;
var CLUSTER_TIME = 231;
var TIMESCALE = 2807729;
function element(b, at) {
  const vint2 = (from, keepMarker) => {
    const first = b[from];
    if (first === void 0 || first === 0)
      return null;
    let len = 1;
    while (!(first & 128 >> len - 1))
      len++;
    if (from + len > b.length)
      return null;
    const mask = 255 >> len;
    let v = keepMarker ? first : first & mask;
    let unknown = (first & mask) === mask;
    for (let i = 1; i < len; i++) {
      v = v * 256 + b[from + i];
      if (b[from + i] !== 255)
        unknown = false;
    }
    return { v, len, unknown };
  };
  const id = vint2(at, true);
  if (!id || id.len > 4)
    return null;
  const size = vint2(at + id.len, false);
  if (!size)
    return null;
  const body = at + id.len + size.len;
  return { id: id.v, at, body, end: size.unknown ? Number.POSITIVE_INFINITY : body + size.v };
}
var uintOf = (b, e) => {
  let v = 0;
  for (let i = e.body; i < e.end; i++)
    v = v * 256 + b[i];
  return v;
};
function segmentOf(b) {
  const ebml = element(b, 0);
  if (!ebml || ebml.id !== 440786851 || !Number.isFinite(ebml.end))
    return null;
  const segment = element(b, ebml.end);
  if (!segment || segment.id !== SEGMENT)
    return null;
  const children = [];
  for (let at = segment.body; at < Math.min(b.length, segment.end); ) {
    const e = element(b, at);
    if (!e || !Number.isFinite(e.end))
      break;
    children.push(e);
    at = e.end;
  }
  return { segment, children };
}
function madePartPieceEnds(file, firstSeconds = MADE_PART_FIRST_PIECE_S) {
  const read = segmentOf(file);
  if (!read || read.segment.end !== file.length)
    return [file.length];
  const info = read.children.find((e) => e.id === INFO);
  let scale = 1e6;
  if (info) {
    for (let at = info.body; at < info.end; ) {
      const e = element(file, at);
      if (!e || e.end > info.end)
        break;
      if (e.id === TIMESCALE)
        scale = uintOf(file, e) || scale;
      at = e.end;
    }
  }
  const clusters = [];
  for (const c of read.children) {
    if (c.id !== CLUSTER)
      continue;
    const t = element(file, c.body);
    if (!t || t.id !== CLUSTER_TIME || t.end > c.end)
      return [file.length];
    clusters.push({ end: c.end, start: uintOf(file, t) * scale / 1e9 });
  }
  if (!clusters.length || read.children[read.children.length - 1].end !== file.length)
    return [file.length];
  const ends = [];
  let want = firstSeconds;
  for (let i = 0; i < clusters.length - 1; i++) {
    const upTo = clusters[i + 1].start;
    if (upTo >= want && ends.length < MADE_PART_MOST_PIECES - 1) {
      ends.push(clusters[i].end);
      want = upTo * 2;
    }
  }
  ends.push(file.length);
  return ends;
}

// packages/core/dist/made-parts.js
var MADE_PARTS_FORMAT = "nswp-made-parts/0.1";
var MADE_PARTS_CODEC = { container: "webm", codec: "opus", channels: 1, rate: 48e3 };
var MADE_PARTS_BITRATE = { usual: 48e3, least: 24e3, most: 128e3 };
var SHA = /^[0-9a-f]{64}$/;
var ID = /^[A-Za-z0-9_.-]{1,64}$/;
function parseMadeParts(input) {
  const c = new Collector();
  if (!isPlainObject(input)) {
    c.error("made_parts_not_object", "", "A parts.json is a JSON object.");
    return c.result(null);
  }
  if (input.format !== MADE_PARTS_FORMAT)
    c.error("format_unknown", "format", `A parts.json says "format": "${MADE_PARTS_FORMAT}".`);
  const work = typeof input.work === "string" && /^[a-z0-9-]{3,120}$/.test(input.work) ? input.work : "";
  if (!work)
    c.error("work_invalid", "work", "It names its work by the work's id, as the folder is named.");
  for (const [k, v] of Object.entries(MADE_PARTS_CODEC))
    if (input[k] !== v)
      c.error("codec_unknown", k, `Parts are served as WebM, Opus, mono, 48 kHz: "${k}": ${JSON.stringify(v)}.`);
  const bitrate = input.bitrate;
  if (typeof bitrate !== "number" || !Number.isInteger(bitrate) || bitrate < MADE_PARTS_BITRATE.least || bitrate > MADE_PARTS_BITRATE.most)
    c.error("bitrate_invalid", "bitrate", `Its bit rate is a whole number of bits a second, ${MADE_PARTS_BITRATE.least} to ${MADE_PARTS_BITRATE.most}.`);
  const f = isPlainObject(input.from) ? input.from : {};
  const from = { render: String(f.render ?? ""), data: String(f.data ?? ""), engine: String(f.engine ?? "") };
  if (!SHA.test(from.render) || !SHA.test(from.data) || !SHA.test(from.engine))
    c.error("from_invalid", "from", "It says what it was made from: the SHA-256 of render.json, data.json and the engine files that make it.");
  const kit = typeof input.kit === "string" ? input.kit : "";
  const partsIn = Array.isArray(input.parts) ? input.parts : [];
  if (!partsIn.length)
    c.error("parts_missing", "parts", "It lists at least one part.");
  const seen = /* @__PURE__ */ new Set();
  const parts2 = [];
  partsIn.forEach((p, i) => {
    const at = `parts[${i}]`;
    if (!isPlainObject(p))
      return c.error("part_invalid", at, "Each part is an object.");
    const singer = typeof p.singer === "string" && ID.test(p.singer) ? p.singer : "";
    const section = typeof p.section === "string" && ID.test(p.section) ? p.section : "";
    const file = typeof p.file === "string" && /^parts\/[A-Za-z0-9_.-]{1,64}\.webm$/.test(p.file) ? p.file : "";
    const bytes = typeof p.bytes === "number" && Number.isInteger(p.bytes) && p.bytes > 0 ? p.bytes : 0;
    const sha2562 = typeof p.sha256 === "string" && SHA.test(p.sha256) ? p.sha256 : "";
    const seconds = typeof p.seconds === "number" && p.seconds > 0 && p.seconds <= 4 * 3600 ? p.seconds : 0;
    if (!singer || !section || !file || !bytes || !sha2562 || !seconds)
      return c.error("part_invalid", at, "Each part names its singer, section, file (parts/<name>.webm), bytes, sha256 and seconds.");
    if (p.kind !== void 0 && p.kind !== "instrument")
      return c.error("part_invalid", at, `A part's "kind" is "instrument", or left out for a singer.`);
    let pieces;
    if (p.pieces !== void 0) {
      const list = Array.isArray(p.pieces) ? p.pieces : [];
      pieces = list.map((x) => isPlainObject(x) && typeof x.bytes === "number" && Number.isInteger(x.bytes) && x.bytes > 0 && typeof x.sha256 === "string" && SHA.test(x.sha256) ? { bytes: x.bytes, sha256: x.sha256 } : { bytes: 0, sha256: "" });
      if (!pieces.length || pieces.length > MADE_PART_MOST_PIECES || pieces.some((x) => !x.bytes) || pieces.reduce((n, x) => n + x.bytes, 0) !== bytes)
        return c.error("pieces_invalid", `${at}.pieces`, `A part's pieces are 1 to ${MADE_PART_MOST_PIECES}, each its bytes and sha256, adding up to the file's bytes.`);
    }
    if (seen.has(singer))
      return c.error("part_twice", at, `${singer} is listed twice.`);
    seen.add(singer);
    parts2.push({ singer, section, ...p.kind === "instrument" ? { kind: "instrument" } : {}, file, bytes, sha256: sha2562, seconds, ...pieces ? { pieces } : {} });
  });
  return c.result({ format: MADE_PARTS_FORMAT, work, ...MADE_PARTS_CODEC, bitrate: typeof bitrate === "number" ? bitrate : 0, from, kit, parts: parts2 });
}

// packages/core/dist/webm-opus.js
var OPUS_PRE_SKIP = 312;
var CLUSTER_MS = 5e3;
var concat = (parts2) => {
  const out = new Uint8Array(parts2.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts2) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};
function vint(n) {
  for (let len = 1; len <= 8; len++) {
    if (n < 2 ** (7 * len) - 1) {
      const out = new Uint8Array(len);
      let v = n;
      for (let i = len - 1; i >= 0; i--) {
        out[i] = v & 255;
        v = Math.floor(v / 256);
      }
      out[0] |= 1 << 8 - len;
      return out;
    }
  }
  throw new Error("webm: an element too large");
}
var idBytes = (id) => {
  const out = [];
  for (let v = id; v > 0; v = Math.floor(v / 256))
    out.unshift(v & 255);
  return Uint8Array.from(out);
};
var el = (id, ...body) => {
  const data = concat(body);
  return concat([idBytes(id), vint(data.length), data]);
};
var uint = (id, n) => {
  const out = [];
  for (let v = n; v > 0 || !out.length; v = Math.floor(v / 256))
    out.unshift(v & 255);
  return el(id, Uint8Array.from(out));
};
var float = (id, x) => {
  const b = new Uint8Array(8);
  new DataView(b.buffer).setFloat64(0, x);
  return el(id, b);
};
var text = (id, s) => el(id, new TextEncoder().encode(s));
function opusHead(channels, rate, preSkip = OPUS_PRE_SKIP) {
  const b = new Uint8Array(19);
  b.set(new TextEncoder().encode("OpusHead"), 0);
  const v = new DataView(b.buffer);
  v.setUint8(8, 1);
  v.setUint8(9, channels);
  v.setUint16(10, preSkip, true);
  v.setUint32(12, rate, true);
  v.setInt16(16, 0, true);
  v.setUint8(18, 0);
  return b;
}
var preSkipOf = (head) => head.length >= 12 && new TextDecoder().decode(head.subarray(0, 8)) === "OpusHead" ? head[10] | head[11] << 8 : OPUS_PRE_SKIP;
function webmOpus(track) {
  if (!track.packets.length)
    throw new Error("webm: a part with no packets");
  const head = track.head && track.head.length >= 19 ? track.head : opusHead(track.channels, track.rate);
  const codecDelayNs = Math.round(preSkipOf(head) / 48e3 * 1e9);
  const ebml = el(440786851, uint(17030, 1), uint(17143, 1), uint(17138, 4), uint(17139, 8), text(17026, "webm"), uint(17031, 4), uint(17029, 2));
  const info = el(357149030, uint(2807729, 1e6), text(19840, "nswp"), text(22337, track.writer ?? "nswp music make"), float(17545, track.frames / track.rate * 1e3));
  const audio = el(225, float(181, track.rate), uint(159, track.channels));
  const entry = el(174, uint(215, 1), uint(29637, 1), uint(131, 2), text(134, "A_OPUS"), el(25506, head), uint(22186, codecDelayNs), uint(22203, 8e7), audio);
  const tracks = el(374648427, entry);
  const clusters = [];
  let open = null;
  const close = () => {
    if (open)
      clusters.push(el(524531317, uint(231, open.at), ...open.blocks));
    open = null;
  };
  for (const p of track.packets) {
    const ms = Math.round(p.timestamp / 1e3);
    if (!open || ms - open.at >= CLUSTER_MS) {
      close();
      open = { at: ms, blocks: [] };
    }
    const rel = ms - open.at;
    const hdr = new Uint8Array(4);
    hdr[0] = 129;
    new DataView(hdr.buffer).setInt16(1, rel);
    hdr[3] = 128;
    open.blocks.push(el(163, hdr, p.data));
  }
  close();
  return concat([ebml, el(408125543, info, tracks, ...clusters)]);
}

// packages/core/dist/index.js
var VERSION = "0.1.0";

// packages/cli/src/item-files.ts
var BOUND_WORDS = {
  address: "it must be an https address with no query, fragment, user name or password",
  "not-hash": "its last part must be the file's own hash, with an extension at most, as a file host names it",
  name: "it isn't on a public name (no IP address, localhost, name of one word, .local, .test or .internal name, or a name ending in a dot)",
  port: "it names a port, and worlds ask only the default one"
};
var MOST = 4e6;
function filesOfNote(event) {
  const out = [];
  for (const t of event.tags) {
    if (t[0] === "model" && t[1] && t[3]) out.push({ label: "model", url: t[1], sha256: t[3] });
    else if (t[0] === "thumb" && t[1] && t[2]) out.push({ label: "thumb", url: t[1], sha256: t[2] });
    else if (t[0] === "script" && t[1] && t[2]) out.push({ label: "script", url: t[1], sha256: t[2] });
    else if (t[0] === "sound" && t[2] && t[3]) out.push({ label: `sound ${t[1]}`, url: t[2], sha256: t[3] });
    else if (t[0] === "sends" && t[2] && t[4]) out.push({ label: `sends ${t[1]}`, url: t[2], sha256: t[4] });
  }
  return out;
}
var getOnline = async (url) => {
  const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(3e4) });
  return { status: res.status, header: (n) => res.headers.get(n), bytes: async () => new Uint8Array(await res.arrayBuffer()) };
};
async function checkItemFiles(dir, get = getOnline) {
  const folder = join(dir, "signed", "items");
  if (!existsSync(folder)) return [];
  const checks = [];
  for (const f of readdirSync(folder).filter((f2) => f2.endsWith(".event.json")).sort()) {
    let event;
    try {
      event = JSON.parse(readFileSync(join(folder, f), "utf8"));
    } catch {
      continue;
    }
    if (event?.kind !== ITEM_KIND || !verifyEvent(event)) continue;
    for (const file of filesOfNote(event)) {
      const bound = hintProblem(file.url, file.sha256);
      if (bound) {
        checks.push({ note: `signed/items/${f}`, ...file, status: null, open: false, matches: null, bound, ok: false });
        continue;
      }
      let status = null;
      let open = false;
      let matches = null;
      try {
        const res = await get(file.url);
        status = res.status;
        open = res.header("access-control-allow-origin") === "*";
        if (status === 200) {
          const bytes = await res.bytes();
          matches = bytes.length <= MOST && bytesToHex(sha256(bytes)) === file.sha256;
        }
      } catch {
      }
      checks.push({ note: `signed/items/${f}`, ...file, status, open, matches, bound: null, ok: status === 200 && open && matches === true });
    }
  }
  return checks;
}
function fileLine(c) {
  if (c.bound) return `${c.note}, ${c.label}: ${c.url} isn't asked by worlds: ${BOUND_WORDS[c.bound]}. Worlds fetch it only from file hosts, by its hash.`;
  const what = c.status === null ? "doesn't answer" : c.status !== 200 ? `answers HTTP ${c.status}` : [c.open ? "sent open" : "sent without Access-Control-Allow-Origin: *", c.matches ? "its hash matches" : "its bytes aren't the file its note signed"].join(", ");
  return `${c.note}, ${c.label}: ${c.url} ${what}`;
}

// packages/cli/src/music-add.ts
import { createHash } from "node:crypto";
import { existsSync as existsSync2, mkdirSync, readFileSync as readFileSync2, writeFileSync } from "node:fs";
import { join as join2 } from "node:path";
var ARCHIVE = "https://music.theologyinsights.org";
var sha = (b) => createHash("sha256").update(b).digest("hex");
var workFiles = (id, site = ARCHIVE) => [
  ["work.json", `${site}/data/works/${id}.json`],
  ["timeline.json", `${site}/data/works/${id}/timeline.json`],
  ["render.json", `${site}/data/works/${id}/render/render.json`],
  ["data.json", `${site}/data/works/${id}/render/data.json`]
];
function unpack(x) {
  if (Array.isArray(x)) return x.map(unpack);
  if (x === null || typeof x !== "object") return x;
  const o = x;
  const rows = (cols) => cols.length ? Math.min(...cols.map((c) => c.length)) : 0;
  const columns = (c) => (Array.isArray(c) ? c : []).map((col) => {
    const u = unpack(col);
    return Array.isArray(u) ? u : [];
  });
  if ("$t" in o) {
    const keys = Array.isArray(o.$t) ? o.$t : [];
    const cols = columns(o.c);
    return Array.from({ length: rows(cols) }, (_, i) => Object.fromEntries(keys.map((k, j) => [k, cols[j]?.[i]])));
  }
  if ("$c" in o) {
    const cols = columns(o.$c);
    return Array.from({ length: rows(cols) }, (_, i) => cols.map((c) => c[i]));
  }
  if ("$d" in o) {
    const d = Array.isArray(o.$d) ? o.$d : [];
    let acc = 0;
    return d.map((v, i) => acc = i ? acc + v : v);
  }
  if ("$r" in o) {
    const r = Array.isArray(o.$r) ? o.$r : [];
    const out = [];
    for (let i = 0; i < r.length; i += 2) for (let k = 0; k < Number(r[i + 1]); k++) out.push(r[i]);
    return out;
  }
  return Object.fromEntries(Object.keys(o).map((k) => [k, unpack(o[k])]));
}
var round = (x) => Math.round(x * 1e4) / 1e4;
function fromThesaurus(workIn, timelineIn, renderIn, dataIn) {
  const work = workIn ?? {};
  const tl = timelineIn ?? {};
  const render = renderIn ?? {};
  const data = unpack(dataIn);
  const curveFor = (label) => {
    const key = Object.entries(data.choir?.parts ?? {}).find(([, p]) => p.label === label)?.[0];
    const c = key ? data.curves?.curves?.[key] : void 0;
    const ref = data.curves?.ref ?? 104;
    return c?.length ? c.map(([t, v]) => [t, Math.max(0, Math.min(1, v / Math.max(1, ref) * 0.8))]) : void 0;
  };
  const parts2 = [];
  for (const p of render.choir?.parts ?? []) {
    const site = data.singers?.[p.id];
    if (!site) continue;
    const field = (id, k) => k in (site.shared ?? {}) ? site.shared[k] : site.own?.[id]?.[k];
    const performers = p.singers.map((s) => {
      const notes = [];
      let t = 0;
      for (const [midi, len] of field(s.id, "notes") ?? []) {
        const start = round(t);
        const end = round(t + len);
        if (midi > 0) notes.push([start, start + round(len) > end ? round(end - start) : round(len), midi]);
        t += len;
      }
      const seed = field(s.id, "seed");
      const syllables = phraseEndsFromText(wordEndsFromText(syllablesOver(notes, field(s.id, "syllables") ?? []), work.text ?? ""), work.text ?? "");
      return { id: s.id, notes, syllables, ...seed !== void 0 ? { seed } : {} };
    });
    const dynamics = curveFor(p.label);
    parts2.push({ id: p.id, label: p.label, kind: "singer", sound: p.label.toLowerCase(), performers, ...dynamics ? { dynamics } : {} });
  }
  const rate = data.events?.sample_rate ?? 48e3;
  for (const p of render.orchestra?.parts ?? []) {
    const rows = data.events?.parts?.find((e) => e.id === p.id)?.events ?? [];
    parts2.push({ id: p.id, label: p.label, kind: "instrument", sound: p.instruments[0]?.replace(/^msg-/, "") ?? p.id, performers: [{ id: p.id, notes: notesFromEvents(rows, rate), syllables: [] }] });
  }
  return {
    format: PERFORMANCE_FORMAT,
    work: { id: work.id ?? "", title: work.title ?? "", composer: work.composer?.name ?? "", credits: (work.sources ?? []).map((s) => ({ role: s.role, title: s.title, license: s.license })) },
    seconds: tl.total_seconds ?? 0,
    timeline: timelineOf(tl),
    parts: parts2
  };
}
function timelineOf(tl) {
  const tempo = tl.tempo ?? [];
  if (typeof tl.beats_per_bar === "number" || !Array.isArray(tl.bar_beats)) return { beatsPerBar: tl.beats_per_bar ?? 0, barStarts: tl.bar_starts ?? [], tempo };
  const begins = tl.bar_beats;
  const barBeats = begins.map((b, i) => round((begins[i + 1] ?? tl.total_beats ?? Number.NaN) - b));
  let at = 0;
  const barStarts = tl.bar_starts ?? (tl.bar_durations ?? []).map((d) => {
    const start = round(at);
    at += d;
    return start;
  });
  return { beatsPerBar: null, barStarts, barBeats, tempo };
}
function syllablesOver(notes, syl) {
  const out = [];
  let n = 0;
  for (let i = 0; i < syl.length && n < notes.length; i++) {
    const s = syl[i];
    const first = notes[n];
    n++;
    while (s.melisma && n < notes.length && notes.length - n > syl.length - i - 1) n++;
    const last = notes[n - 1];
    out.push({ text: s.text, vowel: s.nucleus.ipa, start: first[0], end: round(last[0] + last[1]), wordEnd: s.wordEnd, phraseEnd: s.phraseEnd, stress: s.nucleus.stress ?? 0 });
  }
  return out;
}
var lettersOf = (t) => t.normalize("NFC").toLowerCase().replace(/[^\p{L}]/gu, "");
function wordEndsFromText(syllables, text2) {
  const words = new Set(text2.split(/\s+/).map(lettersOf).filter(Boolean));
  const begins = /* @__PURE__ */ new Set();
  for (const w of words) for (let i = 1; i <= w.length; i++) begins.add(w.slice(0, i));
  const out = syllables.map((x) => ({ ...x }));
  let read = "";
  for (let i = 0; i < out.length; i++) {
    const s = out[i];
    if (s.text.trim() === "~") {
      if (s.wordEnd) read = "";
      continue;
    }
    read += lettersOf(s.text);
    if (s.wordEnd || !words.size) {
      if (s.wordEnd) read = "";
      continue;
    }
    const after = out.slice(i + 1).find((x) => x.text.trim() !== "~");
    const twice = after ? lettersOf(after.text) : "";
    if (twice && after === out[i + 1] && twice === lettersOf(s.text) && begins.has(read) && !begins.has(read + twice)) {
      after.text = "~";
      continue;
    }
    if (after?.wordEnd && twice && words.has(read) && !words.has(twice) && !begins.has(read + twice) && read.length > twice.length && lettersOf(s.text).endsWith(twice)) {
      s.text = withoutLastLetters(s.text, twice.length);
      read = read.slice(0, -twice.length);
      continue;
    }
    if (out[i + 1]?.text.trim() !== "~") continue;
    const next = out.slice(i + 1).find((x) => x.text.trim() !== "~");
    if (!next || !begins.has(read + lettersOf(next.text))) {
      if (words.has(read) || !next) {
        s.wordEnd = true;
        read = "";
      }
    }
  }
  return out;
}
function withoutLastLetters(text2, n) {
  const chars = [...text2.normalize("NFC")];
  let cut = chars.length;
  for (let seen = 0; cut > 0 && seen < n; cut--) if (/\p{L}/u.test(chars[cut - 1])) seen++;
  return chars.slice(0, cut).join("");
}
function phraseEndsFromText(syllables, text2) {
  const out = syllables.map((x) => ({ ...x }));
  if (!out.length || out.some((x) => x.phraseEnd)) return out;
  const held = (x) => x.text.trim() === "~";
  const words = [];
  let open = null;
  for (let i = 0; i < out.length; i++) {
    const s = out[i];
    if (held(s)) continue;
    if (!open) words.push(open = { letters: "", first: i, last: i });
    open.letters += lettersOf(s.text);
    if (s.wordEnd) open = null;
  }
  for (let k = 0; k < words.length; k++) words[k].last = (words[k + 1]?.first ?? out.length) - 1;
  const tokens = text2.split(/\s+/).filter((t) => lettersOf(t));
  const said2 = tokens.map(lettersOf);
  const stops = new Set(tokens.flatMap((t, j) => /[,;:.!?]["'’”)\]]*$/.test(t) ? [j] : []));
  const clauses = [0, ...[...stops].map((j) => j + 1)].filter((j) => j < said2.length);
  let at = 0;
  for (let k = 0; k < words.length; k++) {
    const w = words[k];
    const next = words[k + 1];
    const on = said2[at] === w.letters ? at : clauses.find((j) => said2[j] === w.letters) ?? said2.indexOf(w.letters);
    if (on >= 0) at = on + 1;
    const rest = !next || out[next.first].start > out[w.last].end + 1e-4;
    const stop = on >= 0 && stops.has(on);
    const after = words[k + 2]?.letters;
    const again = !!next && said2[at] !== next.letters && clauses.some((j) => said2[j] === next.letters && (after === void 0 || j + 1 >= said2.length || said2[j + 1] === after));
    if (rest || stop || again) out[w.last].phraseEnd = true;
  }
  return out;
}
function notesFromEvents(rows, rate) {
  const open = /* @__PURE__ */ new Map();
  const out = [];
  let last = 0;
  for (const [sample, kind, channel, a, b] of rows) {
    const t = sample / rate;
    last = Math.max(last, t);
    const key = `${channel}:${a}`;
    if (kind === 0 && b > 0) {
      if (open.has(key)) out.push([round(open.get(key)), round(t - open.get(key)), a]);
      open.set(key, t);
    } else if (kind === 1 || kind === 0 && b === 0) {
      const on = open.get(key);
      if (on !== void 0) {
        if (t > on) out.push([round(on), round(t - on), a]);
        open.delete(key);
      }
    }
  }
  for (const [key, on] of open) if (last > on) out.push([round(on), round(last - on), Number(key.split(":")[1])]);
  return out.sort((x, y) => x[0] - y[0] || x[2] - y[2]);
}
function sf2Info(file) {
  const v = new DataView(file.buffer, file.byteOffset, file.byteLength);
  const tag = (at) => String.fromCharCode(file[at], file[at + 1], file[at + 2], file[at + 3]);
  const out = {};
  if (file.length < 12 || tag(0) !== "RIFF" || tag(8) !== "sfbk") return out;
  for (let p = 12; p + 8 <= file.length; ) {
    const size = v.getUint32(p + 4, true);
    if (tag(p) === "LIST" && tag(p + 8) === "INFO") {
      for (let q = p + 12; q + 8 <= Math.min(file.length, p + 8 + size); ) {
        const n = v.getUint32(q + 4, true);
        out[tag(q)] = new TextDecoder("latin1").decode(file.subarray(q + 8, q + 8 + n)).replace(/\0+$/, "");
        q += 8 + n + (n & 1);
      }
      break;
    }
    p += 8 + size + (size & 1);
  }
  return out;
}
var MIT = `Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;
async function musicAdd(id, o) {
  const said2 = [];
  if (!/^[a-z0-9-]{3,120}$/.test(id)) return { ok: false, said: ["Name a work by its id, as the archive's address has it (work.html?id=\u2026)."] };
  const site = o.site ?? ARCHIVE;
  const get = o.fetch ?? fetch;
  const dir = join2(o.world, "music", id);
  const pinsFile = join2(dir, "fetched.json");
  const pinned = existsSync2(pinsFile) ? JSON.parse(readFileSync2(pinsFile, "utf8")).files : null;
  const files = [];
  for (const [file, url] of workFiles(id, site)) {
    let body;
    if (o.from) {
      const at = join2(o.from, file);
      if (!existsSync2(at)) return { ok: false, said: [`${file}: not in ${o.from}.`] };
      body = new Uint8Array(readFileSync2(at));
    } else {
      const r = await get(url, { headers: { accept: "application/json" } });
      if (!r.ok) return { ok: false, said: [`${url}: HTTP ${r.status}.`] };
      body = new Uint8Array(await r.arrayBuffer());
    }
    try {
      JSON.parse(new TextDecoder().decode(body));
    } catch {
      return { ok: false, said: [`${file}: not JSON.`] };
    }
    const hash = sha(body);
    const pin = pinned?.find((p) => p.file === file);
    if (pin && pin.sha256 !== hash && !o.update) return { ok: false, said: [`${file} changed since it was pinned (${pin.sha256.slice(0, 12)}\u2026, now ${hash.slice(0, 12)}\u2026). Say --update to take it.`] };
    files.push({ file, from: o.from ? `${o.from}/${file}` : url, bytes: body.length, sha256: hash, body });
  }
  const read = (f) => JSON.parse(new TextDecoder().decode(files.find((x) => x.file === f).body));
  const performance2 = fromThesaurus(read("work.json"), read("timeline.json"), read("render.json"), read("data.json"));
  const back = parsePerformance(performance2);
  if (!back.ok) return { ok: false, said: [`The work doesn't read as a performance: ${back.errors.map((e) => `${e.code} at ${e.path}`).join("; ")}.`] };
  mkdirSync(dir, { recursive: true });
  for (const f of files) writeFileSync(join2(dir, f.file), f.body);
  writeFileSync(join2(dir, "performance.json"), `${JSON.stringify(back.value)}
`);
  const work = read("work.json");
  const render = read("render.json");
  const wanted = [...new Set((render.orchestra?.parts ?? []).flatMap((p) => p.instruments ?? []))];
  const fonts = [];
  if (wanted.length && !o.from) {
    const listUrl = `${site}/engine/instruments/instruments.json`;
    const lr = await get(listUrl);
    if (!lr.ok) return { ok: false, said: [`${listUrl}: HTTP ${lr.status}.`] };
    const list = await lr.json();
    const out = join2(o.world, "music", "kit", "engine", "instruments");
    mkdirSync(out, { recursive: true });
    for (const name of wanted) {
      const i = list[name];
      if (!i || !/^[\w.-]+\.sf2$/.test(i.file)) return { ok: false, said: [`instrument ${name}: not in the archive's instruments.json.`] };
      const url = `${site}/engine/instruments/${i.file}`;
      const r = await get(url);
      if (!r.ok) return { ok: false, said: [`${url}: HTTP ${r.status}.`] };
      const body = new Uint8Array(await r.arrayBuffer());
      if (sha(body) !== i.sha256) return { ok: false, said: [`${i.file}: not the hash the archive gives for it.`] };
      writeFileSync(join2(out, i.file), body);
      fonts.push({ file: `music/kit/engine/instruments/${i.file}`, from: url, bytes: body.length, sha256: i.sha256 });
      const info = sf2Info(body);
      if (/MuseScore_General/i.test(info.INAM ?? "") && info.ICOP) {
        const text2 = new TextEncoder().encode(`MIT License

Copyright (c) ${info.ICOP}

${MIT}`);
        writeFileSync(join2(out, "MUSESCORE-GENERAL-LICENSE.txt"), text2);
        fonts.push({ file: "music/kit/engine/instruments/MUSESCORE-GENERAL-LICENSE.txt", from: `written here: the MIT licence, the copyright line as ${i.file} states it (ICOP); its ICMT: ${JSON.stringify(info.ICMT ?? "")}`, bytes: text2.length, sha256: sha(text2) });
      }
    }
  }
  const record = { work: id, title: work.title ?? "", site: o.from ? null : site, added: (/* @__PURE__ */ new Date()).toISOString(), files: files.map(({ body: _b, ...f }) => f), soundfonts: fonts, sources: work.sources ?? [] };
  writeFileSync(pinsFile, `${JSON.stringify(record, null, 2)}
`);
  said2.push(`${id}: ${files.map((f) => `${f.file} ${f.bytes} B`).join(", ")}${fonts.length ? `; ${fonts.filter((f) => f.file.endsWith(".sf2")).length} soundfont(s)` : ""}; performance.json read back (${back.value.parts.length} part(s), ${back.warnings.length} warning(s)); pinned in music/${id}/fetched.json.`);
  const worldFile2 = join2(o.world, "world.json");
  const own2 = existsSync2(worldFile2) ? JSON.parse(readFileSync2(worldFile2, "utf8")) : {};
  if (!(Array.isArray(own2.music) && own2.music.includes(id))) said2.push(`To perform it, name it in this world's world.json, at its top level: "music": [${JSON.stringify(id)}] (the works it performs). Its build then serves it, and the kit's engine at music/kit/.`);
  const wasm = own2.webassembly === true;
  if (!wasm) said2.push(`To make its parts on the visitor's device, this world's world.json needs "webassembly": true beside "world" (it adds 'wasm-unsafe-eval' to the page's script-src, and nothing else); without it the browser refuses the engine.`);
  return { ok: true, said: said2, performance: back.value };
}
function musicPerformersHeard(id, world) {
  const at = join2(world, "music", id, "performance.json");
  if (!existsSync2(at)) return { ok: false, said: [`music/${id}: no performance.json.`] };
  const back = parsePerformance(JSON.parse(readFileSync2(at, "utf8")));
  if (!back.ok) return { ok: false, said: [`music/${id}: its performance.json doesn't read as a performance: ${back.errors.map((e) => `${e.code} at ${e.path}`).join("; ")}.`] };
  const unheard = unheardPerformers(back.value);
  if (!unheard.length) return { ok: true, said: [`music/${id}: every performer has its notes${back.value.parts.some((p) => p.kind === "singer") ? ", and every singer its words" : ""}.`] };
  const words = { no_notes: "no notes", no_syllables: "notes and no words (syllables)" };
  return {
    ok: false,
    said: [
      `music/${id}: ${unheard.map((u) => `${u.part}/${u.performer} has ${words[u.why]}`).join("; ")}. Nobody would see them perform, and a singer's face wouldn't move.`,
      `Bring the work in again from its source (nswp music add ${id} --world <its folder>). A performer meant to rest the whole work says so in performance.json: "rests": true, with no notes.`
    ]
  };
}
function musicCheck(id, world) {
  const dir = join2(world, "music", id);
  const pinsFile = join2(dir, "fetched.json");
  if (!existsSync2(pinsFile)) return { ok: false, said: [`music/${id}: not added (no fetched.json).`] };
  const pins = JSON.parse(readFileSync2(pinsFile, "utf8"));
  const bad = [];
  for (const p of pins.files) {
    const at = join2(dir, p.file);
    if (!existsSync2(at) || sha(new Uint8Array(readFileSync2(at))) !== p.sha256) bad.push(p.file);
  }
  for (const p of pins.soundfonts ?? []) {
    const at = join2(world, p.file);
    if (!existsSync2(at) || sha(new Uint8Array(readFileSync2(at))) !== p.sha256) bad.push(p.file);
  }
  return bad.length ? { ok: false, said: [`music/${id}: ${bad.join(", ")} not as pinned.`] } : { ok: true, said: [`music/${id}: every file as pinned.`] };
}
function musicCastFit(id, world) {
  const worldFile2 = join2(world, "world.json");
  if (!existsSync2(worldFile2)) return null;
  const own2 = JSON.parse(readFileSync2(worldFile2, "utf8"));
  const served = Array.isArray(own2.music) ? own2.music.filter((w) => typeof w === "string") : [];
  const first = served[0];
  if (own2.musicCast === "every" || !first || first === id || !served.includes(id)) return null;
  const read = (w) => {
    const at = join2(world, "music", w, "performance.json");
    if (!existsSync2(at)) return `music/${w}: no performance.json.`;
    const back = parsePerformance(JSON.parse(readFileSync2(at, "utf8")));
    return back.ok ? back.value : `music/${w}: its performance.json doesn't read as a performance: ${back.errors.map((e) => `${e.code} at ${e.path}`).join("; ")}.`;
  };
  const [cast, next] = [read(first), read(id)];
  if (typeof cast === "string" || typeof next === "string") return { ok: false, said: [typeof cast === "string" ? cast : next] };
  const singers = own2.musicCast === "singers";
  const sung = (perf) => singers ? { ...perf, parts: perf.parts.filter((p) => p.kind !== "instrument") } : perf;
  const misfits = castMisfits(castOf(sung(cast).parts), sung(next));
  const whose = singers ? "the singers of" : "the cast of";
  if (!misfits.length) return { ok: true, said: [`music/${id}: fits ${whose} ${first}, the first work this world serves.`] };
  const onlyPlayers = !singers && castMisfits(castOf(cast.parts.filter((p) => p.kind !== "instrument")), { ...next, parts: next.parts.filter((p) => p.kind !== "instrument") }).length === 0;
  return {
    ok: false,
    said: [
      `music/${id}: a choir built with ${whose} ${first}, the first work this world serves, can't sing it: ${misfits.join("; ")}. Choir.perform refuses it, and it would drop out of the jukebox unseen.`,
      onlyPlayers ? `Its singers all have places: only its instruments don't. If this world sings the choir alone, its instruments left out of what it performs, say so in world.json: "musicCast": "singers". Else serve first the work with the largest cast (world.json's "music", first named), or build the choir with every work's cast (o.waiting) and say "musicCast": "every".` : `Serve first the work with the largest cast (world.json's "music", first named), or build the choir with every work's cast (o.waiting) and say so in world.json: "musicCast": "every". A world that sings the choir alone, its instruments left out, says "musicCast": "singers".`
    ]
  };
}

// packages/cli/src/music-make.ts
import { createHash as createHash2 } from "node:crypto";
import { existsSync as existsSync3, mkdirSync as mkdirSync2, readdirSync as readdirSync2, readFileSync as readFileSync3, rmSync, writeFileSync as writeFileSync2 } from "node:fs";
import { createRequire } from "node:module";
import { dirname, extname, join as join3, normalize, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
var sha2 = (b) => createHash2("sha256").update(b).digest("hex");
function piecesOf(file) {
  const ends = madePartPieceEnds(file);
  if (ends.length < 2) return null;
  return ends.map((end, i) => {
    const from = i ? ends[i - 1] : 0;
    return { bytes: end - from, sha256: sha2(file.subarray(from, end)) };
  });
}
var PAGE = "https://music.make";
var TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".json": "application/json", ".wasm": "application/wasm", ".sf2": "application/octet-stream", ".webm": "audio/webm" };
function musicKitFor(world, here = dirname(fileURLToPath(import.meta.url))) {
  const ways = [join3(world, "vendor", "nswp", "music"), join3(here, "music"), join3(here, "..", "..", "sdk", "assets", "music")];
  return ways.find((d) => existsSync3(join3(d, "provenance.json")) && existsSync3(join3(d, "render", "renderer.js"))) ?? null;
}
function madeEngineOf(kit, dir) {
  const read = (f, or) => existsSync3(f) ? JSON.parse(readFileSync3(f, "utf8")) : or;
  const prov = read(join3(kit, "provenance.json"), {});
  const pinOf = new Map((prov.files ?? []).map((f) => [f.path, f.sha256]));
  const engines = read(join3(kit, "engine", "engines.json"), {});
  const render = read(join3(dir, "render.json"), {});
  const fetched = read(join3(dir, "fetched.json"), {});
  const want = [];
  if (render.choir?.parts?.length) {
    const wasm = render.choir.engine?.wasm ?? engines.chimera?.wasm;
    want.push(wasm ? `engine/${wasm}` : "engine/(the chimera engine engines.json names)", "render/chimera-engine.js", "render/chimera-worker.js");
  }
  const files = [];
  if (render.orchestra?.parts?.length) {
    const f = engines.fluidsynth;
    want.push(f?.js ? `engine/${f.js}` : "engine/(fluidsynth's js)", f?.wasm ? `engine/${f.wasm}` : "engine/(fluidsynth's wasm)", "render/fluid-core.js", "render/fluid-worker.js");
    for (const sf of fetched.soundfonts ?? []) if (sf.file.endsWith(".sf2")) files.push([sf.file, sf.sha256]);
  }
  const missing = want.filter((p) => !pinOf.has(p));
  for (const p of want) if (pinOf.has(p)) files.push([p, pinOf.get(p)]);
  files.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
  return { pin: sha2(new TextEncoder().encode(JSON.stringify({ madeBy: files }))), files, missing };
}
function partsNotAsPinned(dir, made) {
  return made.parts.filter((p) => {
    const at = join3(dir, p.file);
    if (!existsSync3(at)) return true;
    const b = new Uint8Array(readFileSync3(at));
    if (b.length !== p.bytes || sha2(b) !== p.sha256) return true;
    let from = 0;
    return !!p.pieces?.some((x) => sha2(b.subarray(from, from += x.bytes)) !== x.sha256);
  });
}
function madePartsProblems(id, world, kit) {
  const dir = join3(world, "music", id);
  const file = join3(dir, "parts.json");
  if (!existsSync3(file)) return [];
  const read = parseMadeParts(JSON.parse(readFileSync3(file, "utf8")));
  if (!read.ok) return [`music/${id}/parts.json: ${read.errors.map((e) => e.message).join(" ")}`];
  const made = read.value;
  const out = [];
  const bad = partsNotAsPinned(dir, made);
  if (bad.length) out.push(`music/${id}: made parts not as pinned: ${bad.map((p) => p.file).join(", ")}. Make them again: nswp music make ${id}`);
  const pins = JSON.parse(readFileSync3(join3(dir, "fetched.json"), "utf8"));
  const pin = (f) => pins.files.find((p) => p.file === f)?.sha256 ?? "";
  const engine = kit && existsSync3(join3(kit, "provenance.json")) ? madeEngineOf(kit, dir) : null;
  if (made.from.render !== pin("render.json") || made.from.data !== pin("data.json")) out.push(`music/${id}: its made parts are from an earlier copy of the work. Make them again: nswp music make ${id}`);
  else if (engine?.missing.length) out.push(`music/${id}: the music kit carries none of ${engine.missing.join(", ")}, which make its parts.`);
  else if (engine && made.from.engine !== engine.pin) out.push(`music/${id}: its made parts are from another version of the music engine (${engine.files.map((f) => f[0]).join(", ")}). Make them again: nswp music make ${id}`);
  return out;
}
function musicRepin(id, where, kitDir) {
  if (!/^[a-z0-9-]{3,120}$/.test(id)) return { ok: false, said: ["Name a work by its id, as its folder in music/ is named."] };
  const world = resolve(where);
  const dir = join3(world, "music", id);
  const file = join3(dir, "parts.json");
  if (!existsSync3(file)) return { ok: false, said: [`music/${id}: no made parts to pin (no parts.json).`] };
  const pinned = musicCheck(id, world);
  if (!pinned.ok) return pinned;
  const read = parseMadeParts(JSON.parse(readFileSync3(file, "utf8")));
  if (!read.ok) return { ok: false, said: [`music/${id}/parts.json: ${read.errors.map((e) => e.message).join(" ")}`] };
  const made = read.value;
  const bad = partsNotAsPinned(dir, made);
  if (bad.length) return { ok: false, said: [`music/${id}: made parts not as pinned: ${bad.map((p) => p.file).join(", ")}. Nothing was changed: make them again, nswp music make ${id}`] };
  const pins = JSON.parse(readFileSync3(join3(dir, "fetched.json"), "utf8"));
  const pin = (f) => pins.files.find((p) => p.file === f)?.sha256 ?? "";
  if (made.from.render !== pin("render.json") || made.from.data !== pin("data.json")) return { ok: false, said: [`music/${id}: its made parts are from an earlier copy of the work. Nothing was changed: make them again, nswp music make ${id}`] };
  const kit = kitDir ? resolve(kitDir) : musicKitFor(world);
  if (!kit || !existsSync3(join3(kit, "provenance.json"))) return { ok: false, said: ["No music kit found: a world from the template has it at vendor/nswp/music/; else say where with --kit <folder>."] };
  const engine = madeEngineOf(kit, dir);
  if (engine.missing.length) return { ok: false, said: [`music/${id}: the music kit carries none of ${engine.missing.join(", ")}, which make its parts. Nothing was changed.`] };
  const files = `${engine.files.map(([p, h]) => `${p} ${h.slice(0, 12)}`).join(", ")}`;
  if (made.from.engine === engine.pin) return { ok: true, said: [`music/${id}: already pinned to what makes it: ${files}.`] };
  const raw = JSON.parse(readFileSync3(file, "utf8"));
  raw.from.engine = engine.pin;
  writeFileSync2(file, `${JSON.stringify(raw, null, 2)}
`);
  return { ok: true, said: [`music/${id}: ${made.parts.length} made parts, each as pinned, now pinned to what makes them: ${files}. Nothing was made again.`] };
}
function musicCheckAll(id, world) {
  const checked = musicCheck(id, world);
  if (!checked.ok) return checked;
  const heard = musicPerformersHeard(id, world);
  if (!heard.ok) return { ok: false, said: [...checked.said, ...heard.said] };
  const pins = { ok: true, said: [...checked.said, ...heard.said] };
  const cast = musicCastFit(id, world);
  if (cast && !cast.ok) return { ok: false, said: [...pins.said, ...cast.said] };
  const r = cast ? { ok: true, said: [...pins.said, ...cast.said] } : pins;
  if (!existsSync3(join3(world, "music", id, "parts.json"))) return r;
  const problems = madePartsProblems(id, world, musicKitFor(world));
  if (problems.length) return { ok: false, said: [...r.said, ...problems] };
  const made = JSON.parse(readFileSync3(join3(world, "music", id, "parts.json"), "utf8"));
  return { ok: true, said: [...r.said, `music/${id}: ${made.parts.length} made parts, each as pinned, from this copy of the work and engine.`] };
}
function lagOf(made, back) {
  const win = 24e3;
  const reach = 2400;
  const most = 6;
  const step = 4;
  const wins = [];
  for (let i = reach; i + win + reach < made.length; i += win) {
    let e = 0;
    for (let k = 0; k < win; k += 8) e += made[i + k] * made[i + k];
    wins.push({ at: i, e });
  }
  wins.sort((x, y) => y.e - x.e);
  const loud = wins.slice(0, most).filter((w) => w.e > 0);
  if (wins.length && !loud.length) return 0;
  const n = loud.length ? win : Math.max(0, made.length - 2 * reach);
  if (!loud.length) loud.push({ at: reach, e: 0 });
  if (n <= 0) return 0;
  const own2 = loud.map((w) => {
    let mm = 0;
    for (let k = 0; k < n; k += step) mm += made[w.at + k] * made[w.at + k];
    return mm;
  });
  let best = 0;
  let bestScore = -Infinity;
  for (let lag = -reach; lag <= reach; lag++) {
    let score = 0;
    for (let j = 0; j < loud.length; j++) {
      const at = loud[j].at;
      const mm = own2[j];
      let c = 0;
      let bb = 0;
      for (let k = 0; k < n; k += step) {
        const x = made[at + k];
        const y = back[at + k + lag] ?? 0;
        c += x * y;
        bb += y * y;
      }
      score += mm > 0 && bb > 0 ? c / Math.sqrt(mm * bb) : 0;
    }
    if (score > bestScore) {
      bestScore = score;
      best = lag;
    }
  }
  return bestScore > 0 ? best : 0;
}
var MAKE_PAGE_SCRIPT = `
const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
async function encode(samples, rate, bitrate) {
  const packets = [];
  let head = null;
  let failed = null;
  const enc = new AudioEncoder({
    output: (chunk, meta) => {
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      packets.push({ t: chunk.timestamp, data: b64(data) });
      const d = meta && meta.decoderConfig && meta.decoderConfig.description;
      if (d && !head) head = b64(d instanceof ArrayBuffer ? new Uint8Array(d) : new Uint8Array(d.buffer, d.byteOffset, d.byteLength));
    },
    error: (e) => (failed = e),
  });
  enc.configure({ codec: "opus", sampleRate: rate, numberOfChannels: 1, bitrate, opus: { application: "audio" } });
  for (let i = 0; i < samples.length; i += rate) {
    const part = samples.slice(i, Math.min(samples.length, i + rate));
    const data = new AudioData({ format: "f32-planar", sampleRate: rate, numberOfFrames: part.length, numberOfChannels: 1, timestamp: Math.round((i / rate) * 1e6), data: part });
    enc.encode(data);
    data.close();
  }
  await enc.flush();
  enc.close();
  if (failed) throw failed;
  return { head, packets };
}
const lagOf = ${lagOf.toString()};
window.makeParts = async (work, bitrate, workers) => {
  const base = "/music/kit/render/";
  const [lib, core, pool, store] = await Promise.all([import(base + "renderer.js"), import(base + "core.js"), import(base + "pool.js"), import(base + "store.js")]);
  const r = await lib.Renderer.open({ workBase: "/music/" + work + "/", engineBase: "/music/kit/engine/", store: await store.StemStore.open({ memory: true }) });
  const ctx = r._ctx(undefined, r.choirParts.map((p) => p.id));
  const most = Math.max(0, ...r.choirParts.map((p) => p.singerList.length));
  const singers = [];
  for (let i = 0; i < most; i++) for (const part of r.choirParts) if (i < part.singerList.length) singers.push({ s: part.singerList[i], section: part.id, voice: part.voice });
  // The instruments first (the organ, the strings): quick, by FluidSynth with the soundfonts the work names, as a
  // visitor's device would make them (makeInstrumentParts), each folded to mono.
  const orch = r.events ? r.orchParts : [];
  await window.handOrder([...orch.map((p) => ({ singer: p.id, section: p.id, kind: "instrument" })), ...singers.map((x) => ({ singer: x.s.id, section: x.section }))]);
  if (orch.length) {
    const fluid = new pool.WorkerPool(1);
    try {
      const wasm = await r._fluidWasm();
      let first = true;
      const sent = new Set();
      for (const p of orch) {
        const begun = performance.now();
        const sf2s = await Promise.all(p.instruments.map((i) => r._sf2(i)));
        const ev = r.events.parts[p.evIndex];
        const res = await fluid.run("fluid", () => {
          const sf2 = {};
          p.instruments.forEach((i, k) => { if (!sent.has(i)) { sf2[i] = sf2s[k]; sent.add(i); } });
          const msg = { engineJs: r.engineBase + r.engines.fluidsynth.js, sf2, instruments: p.instruments, events: ev.events, nFrames: r.events.n_frames, rate: r.rate, synth: (r.render.orchestra && r.render.orchestra.synth) || {} };
          if (first) { msg.wasm = wasm; first = false; }
          return { msg };
        });
        const mono = new Float32Array(res.stem.length >> 1);
        for (let i = 0; i < mono.length; i++) mono[i] = 0.5 * (res.stem[2 * i] + res.stem[2 * i + 1]);
        const made = Math.round((performance.now() - begun) / 1000);
        const { head, packets } = await encode(mono, r.rate, bitrate);
        const file = await window.handPart({ singer: p.id, section: p.id, kind: "instrument", rate: r.rate, frames: mono.length, head, packets, made });
        const bytes = await (await fetch("/music/" + work + "/" + file, { cache: "no-store" })).arrayBuffer();
        const back = (await new OfflineAudioContext(1, 1, r.rate).decodeAudioData(bytes)).getChannelData(0);
        await window.handCheck({ singer: p.id, frames: mono.length, decoded: back.length, lag: lagOf(mono, back) });
      }
    } finally { fluid.cancel(); }
  }
  if (!singers.length) return;
  const mod = await r._chimeraModule();
  const workerPool = new pool.WorkerPool(workers);
  let next = 0;
  const one = async () => {
    while (next < singers.length) {
      const { s, section, voice } = singers[next++];
      const begun = performance.now();
      const inp = await r._input(s);
      const jsonText = core.applyOverrides(inp.text, inp.json, ctx.voice);
      const res = await workerPool.run("chimera", (wm) => { const msg = { jsonText, voice }; if (!wm.module) { msg.module = mod; wm.module = true; } return { msg }; });
      const made = Math.round((performance.now() - begun) / 1000);
      const { head, packets } = await encode(res.samples, res.rate, bitrate);
      const file = await window.handPart({ singer: s.id, section, rate: res.rate, frames: res.samples.length, head, packets, made });
      const bytes = await (await fetch("/music/" + work + "/" + file, { cache: "no-store" })).arrayBuffer();
      const back = (await new OfflineAudioContext(1, 1, res.rate).decodeAudioData(bytes)).getChannelData(0);
      await window.handCheck({ singer: s.id, frames: res.samples.length, decoded: back.length, lag: lagOf(res.samples, back) });
    }
  };
  try { await Promise.all(Array.from({ length: Math.max(1, workers) }, one)); } finally { workerPool.cancel(); }
};
document.title = "ready";
`;
async function playwright(world) {
  for (const from of [join3(resolve(world), "package.json"), fileURLToPath(import.meta.url)]) {
    try {
      const at = createRequire(from).resolve("playwright-core");
      const m = await import(pathToFileURL(at).href);
      const chromium = m.chromium ?? m.default?.chromium;
      if (chromium) return { chromium };
    } catch {
    }
  }
  return null;
}
function musicPieces(id, o) {
  if (!/^[a-z0-9-]{3,120}$/.test(id)) return { ok: false, said: ["Name a work by its id, as its folder in music/ is named."] };
  const dir = join3(resolve(o.world), "music", id);
  const file = join3(dir, "parts.json");
  if (!existsSync3(file)) return { ok: false, said: [`music/${id} has no made parts to pin in pieces. Make them: nswp music make ${id}`] };
  const read = parseMadeParts(JSON.parse(readFileSync3(file, "utf8")));
  if (!read.ok) return { ok: false, said: [`music/${id}/parts.json: ${read.errors.map((e) => e.message).join(" ")}`] };
  const parts2 = [];
  for (const p of read.value.parts) {
    const at = join3(dir, p.file);
    const b = existsSync3(at) ? new Uint8Array(readFileSync3(at)) : null;
    if (!b || b.length !== p.bytes || sha2(b) !== p.sha256) return { ok: false, said: [`music/${id}/${p.file} is not as pinned. Make the parts again: nswp music make ${id}. Nothing was changed.`] };
    const { pieces: _was, ...rest } = p;
    const pieces = piecesOf(b);
    parts2.push({ ...rest, ...pieces ? { pieces } : {} });
  }
  const made = { ...read.value, parts: parts2 };
  const check2 = parseMadeParts(made);
  if (!check2.ok) return { ok: false, said: [`music/${id}: ${check2.errors.map((e) => e.message).join(" ")} Nothing was changed.`] };
  writeFileSync2(file, `${JSON.stringify(made, null, 2)}
`);
  const counts = parts2.map((p) => p.pieces?.length ?? 1);
  return { ok: true, said: [`music/${id}/parts.json: ${parts2.length} parts pinned in pieces (${Math.min(...counts)}\u2013${Math.max(...counts)} a part, the first the header and 10 s), from their files as they are. A visitor's device plays each from its opening while the rest comes.`] };
}
async function musicMake(id, o) {
  const said2 = [];
  const say = o.say ?? (() => {
  });
  if (!/^[a-z0-9-]{3,120}$/.test(id)) return { ok: false, said: ["Name a work by its id, as its folder in music/ is named."] };
  const world = resolve(o.world);
  const dir = join3(world, "music", id);
  const pinned = musicCheck(id, world);
  if (!pinned.ok) return { ok: false, said: [...pinned.said, `Bring it in first: nswp music add ${id}`] };
  const kit = o.kit ? resolve(o.kit) : musicKitFor(world);
  if (!kit || !existsSync3(join3(kit, "render", "renderer.js"))) return { ok: false, said: ["No music kit found: a world from the template has it at vendor/nswp/music/ (kit 0.136.0 on); else say where with --kit <folder>."] };
  const engineMissing = madeEngineOf(kit, dir).missing;
  if (engineMissing.length) return { ok: false, said: [`music/${id}: the music kit carries none of ${engineMissing.join(", ")}, which make its parts.`] };
  const bitrate = o.bitrate ?? MADE_PARTS_BITRATE.usual;
  if (!Number.isInteger(bitrate) || bitrate < MADE_PARTS_BITRATE.least || bitrate > MADE_PARTS_BITRATE.most) return { ok: false, said: [`The bit rate is ${MADE_PARTS_BITRATE.least} to ${MADE_PARTS_BITRATE.most} bits a second.`] };
  const workers = Math.max(1, Math.min(8, o.workers ?? 4));
  const pw = await playwright(world);
  if (!pw) return { ok: false, said: ["This needs playwright-core, as `npm run preview` does: npm install playwright-core"] };
  let browser;
  try {
    browser = await pw.chromium.launch({ channel: "chrome", headless: true });
  } catch {
    try {
      browser = await pw.chromium.launch({ headless: true });
    } catch (e) {
      return { ok: false, said: [`No Chrome to make the parts in (Google Chrome, or the Chromium playwright keeps): ${String(e).split("\n")[0]}`] };
    }
  }
  const out = join3(dir, "parts");
  const fresh = join3(dir, `parts.making-${process.pid}`);
  rmSync(fresh, { recursive: true, force: true });
  mkdirSync2(fresh, { recursive: true });
  const fontDir = join3(world, "music", "kit", "engine", "instruments");
  const serve = (path) => {
    const p = normalize(decodeURIComponent(path));
    const inside = (base, rest) => {
      const f = join3(base, rest);
      return f.startsWith(base + sep) && existsSync3(f) ? f : null;
    };
    if (p.startsWith("/music/kit/engine/instruments/")) return inside(fontDir, p.slice("/music/kit/engine/instruments/".length)) ?? inside(kit, p.slice("/music/kit/".length));
    if (p.startsWith("/music/kit/")) return inside(kit, p.slice("/music/kit/".length));
    if (p.startsWith(`/music/${id}/parts/`)) return inside(fresh, p.slice(`/music/${id}/parts/`.length));
    if (p.startsWith(`/music/${id}/`)) return inside(dir, p.slice(`/music/${id}/`.length));
    return null;
  };
  const parts2 = /* @__PURE__ */ new Map();
  let order = [];
  const bad = [];
  const begun = Date.now();
  try {
    const page = await browser.newPage();
    page.on("pageerror", (e) => bad.push(`the page: ${e.message ?? ""}`));
    await page.route(`${PAGE}/**`, async (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === "/make.html") return route.fulfill({ status: 200, body: '<!doctype html><meta charset="utf-8"><title>making</title><script type="module" src="/make.js"></script>', headers: { "content-type": TYPES[".html"] } });
      if (path === "/make.js") return route.fulfill({ status: 200, body: MAKE_PAGE_SCRIPT, headers: { "content-type": TYPES[".js"] } });
      const file = serve(path);
      if (!file) return route.fulfill({ status: 404, body: "" });
      return route.fulfill({ status: 200, body: readFileSync3(file), headers: { "content-type": TYPES[extname(file)] ?? "application/octet-stream" } });
    });
    await page.exposeFunction("handOrder", ((list) => {
      order = list;
      const players = list.filter((x) => x.kind === "instrument");
      const singing = list.filter((x) => x.kind !== "instrument");
      say(`${players.length ? `${players.length} instrument part${players.length === 1 ? "" : "s"} to make first (${players.map((x) => x.singer).join(" ")}), then ` : ""}${singing.length} singers (${singing.map((x) => x.singer).join(" ")}), ${workers} at once`);
    }));
    await page.exposeFunction("handPart", ((p) => {
      if (p.rate !== MADE_PARTS_CODEC.rate) throw new Error(`${p.singer} was made at ${p.rate} Hz, not ${MADE_PARTS_CODEC.rate}`);
      const name = p.singer.replace(/[^A-Za-z0-9_.-]/g, "_");
      const bytes = webmOpus({ head: p.head ? Buffer.from(p.head, "base64") : null, channels: 1, rate: p.rate, frames: p.frames, packets: p.packets.map((x) => ({ timestamp: x.t, data: Buffer.from(x.data, "base64") })), writer: `nswp music make (kit ${KIT_VERSION})` });
      writeFileSync2(join3(fresh, `${name}.webm`), bytes);
      const pieces = piecesOf(bytes);
      parts2.set(p.singer, { singer: p.singer, section: p.section, ...p.kind === "instrument" ? { kind: "instrument" } : {}, file: `parts/${name}.webm`, bytes: bytes.length, sha256: sha2(bytes), seconds: Math.round(p.frames / p.rate * 1e3) / 1e3, ...pieces ? { pieces } : {} });
      say(`${p.singer}: made in ${p.made} s, ${(bytes.length / 1e6).toFixed(2)} MB`);
      return `parts/${name}.webm`;
    }));
    await page.exposeFunction("handCheck", ((c) => {
      if (Math.abs(c.decoded - c.frames) > 2 * 960 || Math.abs(c.lag) > 48) bad.push(`${c.singer}: decoded back ${c.decoded} samples, made ${c.frames}, ${c.lag} samples off its start`);
    }));
    await page.goto(`${PAGE}/make.html`);
    await page.waitForFunction("document.title === 'ready'");
    await page.evaluate(`window.makeParts(${JSON.stringify(id)}, ${bitrate}, ${workers})`);
  } catch (e) {
    bad.push(String(e instanceof Error ? e.message : e).split("\n")[0]);
  } finally {
    await browser.close();
  }
  if (bad.length || parts2.size !== order.length || !order.length) {
    rmSync(fresh, { recursive: true, force: true });
    return { ok: false, said: [`music/${id}: the parts weren't made${bad.length ? `: ${bad.slice(0, 4).join("; ")}` : "."} Nothing was changed.`] };
  }
  const pins = JSON.parse(readFileSync3(join3(dir, "fetched.json"), "utf8"));
  const pin = (f) => pins.files.find((p) => p.file === f)?.sha256 ?? "";
  const made = {
    format: MADE_PARTS_FORMAT,
    work: id,
    ...MADE_PARTS_CODEC,
    bitrate,
    from: { render: pin("render.json"), data: pin("data.json"), engine: madeEngineOf(kit, dir).pin },
    kit: KIT_VERSION,
    parts: order.map((x) => parts2.get(x.singer))
  };
  const check2 = parseMadeParts(made);
  if (!check2.ok) {
    rmSync(fresh, { recursive: true, force: true });
    return { ok: false, said: [`music/${id}: ${check2.errors.map((e) => e.message).join(" ")}`] };
  }
  rmSync(out, { recursive: true, force: true });
  mkdirSync2(out, { recursive: true });
  for (const f of readdirSync2(fresh)) writeFileSync2(join3(out, f), readFileSync3(join3(fresh, f)));
  rmSync(fresh, { recursive: true, force: true });
  writeFileSync2(join3(dir, "parts.json"), `${JSON.stringify(made, null, 2)}
`);
  const total = made.parts.reduce((n, p) => n + p.bytes, 0);
  said2.push(`music/${id}/parts/: ${made.parts.length} parts, Opus at ${bitrate / 1e3} kbit/s in WebM, ${(total / 1e6).toFixed(1)} MB in all (${(Math.min(...made.parts.map((p) => p.bytes)) / 1e6).toFixed(2)}\u2013${(Math.max(...made.parts.map((p) => p.bytes)) / 1e6).toFixed(2)} MB a part), made in ${Math.round((Date.now() - begun) / 1e3)} s.`);
  said2.push(`Each decoded back with Web Audio and starts at the work's second 0. Pinned in music/${id}/parts.json. A visitor's device fetches them in place of making them.`);
  return { ok: true, said: said2 };
}

// packages/cli/src/index.ts
var argv = process.argv.slice(2);
var flag = (name) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : void 0;
};
var has = (name) => argv.includes(`--${name}`);
var positional = argv.filter((a, i) => !a.startsWith("--") && !(i > 0 && argv[i - 1].startsWith("--") && !["json", "verify", "update"].includes(argv[i - 1].slice(2))));
var tty = process.stdout.isTTY;
var paint = (code) => (s) => tty ? `\x1B[${code}m${s}\x1B[0m` : s;
var green = paint("32");
var red = paint("31");
var yellow = paint("33");
var dim = paint("2");
var bold = paint("1");
var OK = green("\u2714");
var BAD = red("\u2716");
var WARN = yellow("!");
function printIssues(errors, warnings, indent = "  ") {
  for (const e of errors) console.log(`${indent}${BAD} ${e.message} ${dim(`[${e.code}]`)}`);
  for (const w of warnings) console.log(`${indent}${WARN} ${w.message} ${dim(`[${w.code}]`)}`);
}
function relaysArg() {
  const r = flag("relays");
  return r ? r.split(",").map((s) => s.trim()).filter(Boolean) : DEFAULT_RELAYS;
}
async function check(url) {
  const json = has("json");
  const report = { url };
  const out = (s = "") => {
    if (!json) console.log(s);
  };
  const dest = checkDestination(url);
  if (!dest.ok) {
    if (json) console.log(JSON.stringify({ url, error: dest.error }, null, 2));
    else console.log(`${BAD} ${dest.error.message} ${dim(`[${dest.error.code}]`)}`);
    return 1;
  }
  const d = dest.value;
  report.destination = d;
  out(bold(`Destination  ${dim(d.hostPrefix)}${d.registrableDomain ?? d.hostname}`));
  out(dim(`             ${d.url}`));
  printIssues([], dest.warnings);
  let failed = false;
  try {
    const res = await fetch(d.url, { redirect: "manual" });
    report.entryStatus = res.status;
    if (res.status >= 300 && res.status < 400) out(`  ${WARN} Entry URL redirects (HTTP ${res.status}) to ${res.headers.get("location") ?? "?"}.`);
    else if (!res.ok) {
      out(`  ${BAD} Entry URL returned HTTP ${res.status}.`);
      failed = true;
    } else {
      out(`  ${OK} Entry URL responds (HTTP ${res.status}).`);
      const cache = res.headers.get("cache-control");
      report.cacheControl = cache;
      if (servedFresh(cache)) out(`  ${OK} A browser asks for the latest page each time (Cache-Control: ${cache}).`);
      else out(`  ${WARN} A browser may go on using an old copy of this page after you update it (Cache-Control: ${cache ?? "none"}). Serve the page and its scripts with "Cache-Control: no-cache".`);
    }
  } catch {
    out(`  ${BAD} Entry URL is unreachable.`);
    failed = true;
  }
  out();
  out(bold("Manifest"));
  const m = await fetchManifest(d.url);
  report.manifest = { url: m.url, corsHeader: m.corsHeader ?? null, issues: m.issues, warnings: m.warnings };
  out(dim(`  ${m.url}`));
  if (m.manifest) {
    out(`  ${OK} Valid manifest (${Object.keys(m.manifest.worlds).length} world(s), ${Object.keys(m.manifest.publishers).length} publisher(s)).`);
    if (m.corsHeader === "*") out(`  ${OK} Access-Control-Allow-Origin: *`);
    else if (m.corsHeader == null) {
      out(`  ${BAD} Missing Access-Control-Allow-Origin: * (browser clients can't read it).`);
      failed = true;
    }
    if (m.manifest.listing === "deny") out(`  ${WARN} listing: deny \u2014 this origin opts out of third-party listings.`);
    const age = kitAge(m.manifest.kit);
    report.kit = { site: m.manifest.kit ?? null, tool: KIT_VERSION, age };
    if (age === "unknown") out(`  ${WARN} The manifest doesn't say which kit the site was built with ("kit"). A visitor's client can't tell how old its controls are.`);
    else if (age === "older") out(`  ${WARN} Built with kit ${m.manifest.kit}; this tool is ${KIT_VERSION}. It still works. Update it to get what has been added since.`);
    else out(`  ${OK} Built with kit ${m.manifest.kit}.`);
  }
  const noManifest = !m.manifest && m.issues.length > 0 && m.issues.every((i) => i.code === "manifest_not_found");
  if (noManifest) out(`  ${WARN} No manifest at the well-known path, so nothing here can be verified.`);
  else {
    if (!m.manifest) failed = true;
    printIssues(m.issues, m.warnings);
  }
  out();
  out(bold("Announcements"));
  const relays = [.../* @__PURE__ */ new Set([...relaysArg(), ...m.manifest?.relays ?? []])];
  const byR = await queryRelays(relays, { kinds: [WORLD_KIND], "#r": [d.url] });
  const fromManifest = m.manifest ? await queryRelays(relays, { kinds: [WORLD_KIND], authors: Object.keys(m.manifest.publishers), "#d": Object.keys(m.manifest.worlds) }) : { events: [], relays: {} };
  const events = latestAddressable([...byR.events, ...fromManifest.events]);
  report.relays = byR.relays;
  out(dim(`  relays: ${Object.entries(byR.relays).map(([r, s]) => `${r.replace("wss://", "")} ${s}`).join(", ")}`));
  const found = [];
  if (events.length === 0) out(`  ${WARN} No announcements found on these relays. The world can still be listed by URL, but not shown as verified.`);
  let anyVerified = false;
  let seeDoor = null;
  for (const e of events) {
    const w = parseWorldEvent(e);
    if (!w.ok) {
      out(`  ${BAD} ${e.id.slice(0, 12)}\u2026 invalid announcement`);
      printIssues(w.errors, w.warnings, "      ");
      found.push({ id: e.id, valid: false, errors: w.errors });
      continue;
    }
    const v = m.manifest ? verifyOrigin(w.value, m.manifest, m.url) : null;
    if (v?.verified) anyVerified = true;
    out(`  ${v?.verified ? OK : WARN} ${bold(w.value.title)} ${dim(`by ${e.pubkey.slice(0, 12)}\u2026  d=${w.value.d}`)}`);
    out(`      ${v?.verified ? green("verified for this origin") : yellow("listed, not verified")}`);
    out(`      ${discoveryOf(w.value) === "doors" ? "found only through doors: left out of search, feeds and other people's lists (the maker's wish, not secrecy)" : "found everywhere"}`);
    if (v && !v.verified) for (const c of v.checks.filter((x) => !x.ok)) out(`      ${BAD} ${c.message}`);
    printIssues([], w.warnings, "      ");
    const naddr = encodeNaddr({ kind: WORLD_KIND, pubkey: e.pubkey, identifier: w.value.d, relays: relays.slice(0, 3) });
    out(dim(`      ${naddr}`));
    const airlock = m.manifest?.worlds[w.value.d]?.airlock;
    if (v?.verified && airlock && !seeDoor) seeDoor = `${airlock}#to=${naddr}`;
    found.push({ id: e.id, pubkey: e.pubkey, d: w.value.d, valid: true, verified: v?.verified ?? false, discovery: discoveryOf(w.value), checks: v?.checks ?? [] });
  }
  report.announcements = found;
  report.verified = anyVerified;
  const files = await checkItemFiles(process.cwd());
  if (files.length) {
    out();
    out(bold("Items' files (signed/items/)"));
    for (const f of files) out(`  ${f.ok ? OK : BAD} ${fileLine(f)}`);
    if (files.some((f) => !f.ok)) failed = true;
    report.itemFiles = files.map(({ note, label, url: url2, status, open, matches, ok }) => ({ note, label, url: url2, status, open, matches, ok }));
  }
  out();
  if (json) console.log(JSON.stringify(report, null, 2));
  else {
    out(failed ? red("Problems found.") : anyVerified ? green("Verified world.") : yellow("Reachable, but not verified."));
    if (!failed && seeDoor) out(`See your door: ${seeDoor}`);
  }
  return failed ? 1 : 0;
}
function validateFile(path) {
  const data = JSON.parse(readFileSync4(path, "utf8"));
  let kind = "unknown";
  let r;
  if (data?.kind === ITEM_KIND) return validateItemEvent(data);
  if (typeof data?.kind === "number") {
    kind = data.kind === CURATION_SET_KIND ? "list (kind 30004)" : `event (kind ${data.kind})`;
    r = data.kind === CURATION_SET_KIND ? parseListEvent(data) : parseWorldEvent(data);
    if (hasEventShape(data)) console.log(verifyEvent(data) ? `${OK} signature valid` : `${BAD} signature INVALID`);
  } else if (typeof data?.schema === "string" && data.schema.startsWith("nswp/manifest/")) {
    kind = "manifest";
    r = parseManifest(data, { byteLength: readFileSync4(path).length });
  } else if (typeof data?.schema === "string" && data.schema.startsWith("nswp/portal/")) {
    kind = "portal";
    r = parsePortal(data);
  } else if (data && typeof data === "object" && !Array.isArray(data) && "d" in data && "model" in data) {
    return validateItemInput(data);
  } else {
    console.log(`${BAD} Not a world event, list, manifest, portal, item or item's description.`);
    return 1;
  }
  console.log(`${r.ok ? OK : BAD} ${kind} ${r.ok ? "is valid" : "is invalid"}`);
  printIssues(r.ok ? [] : r.errors ?? [], r.warnings);
  return r.ok ? 0 : 1;
}
function addressLines(kind, pubkey, d) {
  return [`  coordinate ${kind}:${pubkey}:${d}`, `  address    ${encodeNaddr({ kind, pubkey, identifier: d, relays: relaysArg().slice(0, 3) })}`];
}
function validateItemInput(input) {
  const { errors, warnings } = itemProblems(input);
  const modelPath = flag("model");
  if (modelPath) {
    let bytes = null;
    try {
      bytes = new Uint8Array(readFileSync4(modelPath));
    } catch {
      errors.push({ code: "model-file", path: "model", message: `model: ${modelPath} couldn't be read` });
    }
    if (bytes) {
      const hash = bytesToHex(sha256(bytes));
      if (input.model?.sha256 !== hash) errors.push({ code: "model-hash", path: "model.sha256", message: `model.sha256 isn't ${modelPath}'s: its hash is ${hash}. A world draws nothing for a file whose hash isn't the one named` });
      const read = readGlb(bytes);
      const measured = measureGlb(bytes);
      if (!read.ok) errors.push({ code: "model-glb", path: "model", message: `model: ${modelPath} can't be an item's model: ${modelWhy(read.why)}` });
      else if (measured && Array.isArray(input.size) && input.size.length === 3 && measured.size.some((side, i) => Math.abs(side - Number(input.size[i])) > 2e-3))
        warnings.push({ code: "model-size", path: "size", message: `size says ${input.size.join(" \xD7 ")} m, and ${modelPath} measures ${measured.size.join(" \xD7 ")} m: it is drawn scaled to the size it says` });
    }
  }
  const built = errors.length ? null : buildItem({ ...input, now: 0, maker: "0".repeat(64) });
  console.log(built ? `${OK} ${input.title}: its description is ready to sign${modelPath && !errors.length ? `, and ${modelPath} is its model` : ""}` : `${BAD} ${typeof input.d === "string" ? input.d : "this item"} can't be signed as it stands`);
  printIssues(errors, warnings);
  if (built) {
    const guessed = heldGuessed(parseItem({ ...built, pubkey: "0".repeat(64), id: "0".repeat(64), sig: "0".repeat(128) }));
    if (guessed) console.log(`  ${WARN} ${guessed}`);
    if (input.sale) {
      console.log(`  ${OK} ${saleWords(input.sale)}`);
      const least = leastSalePrice(input.sale);
      if (input.sale.sats < least) console.log(`  ${WARN} the selling service may refuse a price this small until ecash: over Lightning today it sells at ${least.toLocaleString("en-US")} sats or more`);
    }
  }
  return built ? 0 : 1;
}
function validateItemEvent(event) {
  const signed = hasEventShape(event) && verifyEvent(event);
  console.log(signed ? `${OK} signature valid` : `${BAD} signature INVALID`);
  const item = parseItem(event);
  if (!item) {
    console.log(`${BAD} item (kind ${ITEM_KIND}) is invalid: it names no usable model, no name, no title or no size`);
    return 1;
  }
  console.log(`${signed ? OK : BAD} item (kind ${ITEM_KIND}) ${signed ? "is valid" : "is unsigned or altered"}: ${item.title}`);
  for (const line of addressLines(ITEM_KIND, event.pubkey, item.d)) console.log(line);
  if (event.tags.some((t) => t[0] === "price")) {
    const sold = readThingForSale(event, `${ITEM_KIND}:${event.pubkey}:${item.d}`, { issuers: issuersFor() });
    if (sold.ok) {
      const t = sold.thing;
      const share = (to) => t.shares.find((x) => x.to === to)?.parts;
      const shop = share("place");
      console.log(`  ${OK} ${saleWords({ sats: t.sats, ...t.term !== null ? { term: t.term } : {}, ...shop !== void 0 ? { shop } : {}, platform: t.platform, rate: share(t.platform) ?? 0 })}`);
    } else console.log(`  ${WARN} it has a price, but a buyer's kit doesn't read it as for sale: ${sold.why}`);
  }
  return signed ? 0 : 1;
}
function address(path) {
  const event = JSON.parse(readFileSync4(path, "utf8"));
  if (!hasEventShape(event) || !verifyEvent(event)) {
    console.log(`${BAD} ${path} isn't a signed event: sign it first (nswp sign-item, sign-world or sign-list).`);
    return 1;
  }
  const d = event.tags.find((t) => t[0] === "d")?.[1];
  if (!(event.kind >= 3e4 && event.kind < 4e4) || typeof d !== "string") {
    console.log(`${BAD} ${path} (kind ${event.kind}) has no address: only an item, a world or a list does.`);
    return 1;
  }
  if (event.kind === ITEM_KIND && !parseItem(event)) {
    console.log(`${BAD} ${path} is an item no reader can use: nswp validate says why.`);
    return 1;
  }
  console.log(`${OK} ${event.kind === ITEM_KIND ? "item" : event.kind === WORLD_KIND ? "world" : event.kind === CURATION_SET_KIND ? "list" : `kind ${event.kind}`} ${d}, by ${event.pubkey.slice(0, 12)}\u2026`);
  for (const line of addressLines(event.kind, event.pubkey, d)) console.log(line);
  return 0;
}
function readKey(path) {
  const hex = readFileSync4(path, "utf8").trim();
  if (!/^[0-9a-f]{64}$/.test(hex)) throw new Error(`${path} must contain a 64-character hex secret key`);
  return hexToBytes(hex);
}
function keygen(path) {
  if (existsSync4(path)) {
    console.log(`${BAD} ${path} already exists; refusing to overwrite.`);
    return 1;
  }
  const sk = schnorr.utils.randomSecretKey();
  writeFileSync3(path, `${bytesToHex(sk)}
`, { mode: 384 });
  chmodSync(path, 384);
  console.log(`${OK} Wrote secret key to ${path} (mode 600). Keep it out of git.`);
  console.log(`  pubkey ${getPublicKey(sk)}`);
  return 0;
}
function makeItem2(path) {
  const title = flag("title");
  const host = flag("host");
  if (!title || !host) {
    console.log(`${BAD} --title and --host are required: what it is called, and the https address its files will be served from (ending in /)`);
    return 1;
  }
  let bytes;
  try {
    bytes = new Uint8Array(readFileSync4(path));
  } catch {
    console.log(`${BAD} ${path} couldn't be read`);
    return 1;
  }
  const kind = flag("kind") ?? "held";
  if (!MADE_KINDS.includes(kind)) {
    console.log(`${BAD} --kind is held (the default), placed or worn`);
    return 1;
  }
  const made = makeItem(bytes, { title, ...flag("d") ? { d: flag("d") } : {}, ...flag("summary") ? { summary: flag("summary") } : {}, kind });
  if (!made.ok) {
    if (made.why === "item") console.log(`${BAD} that doesn't make an item: its name must be lower-case letters, digits and hyphens, and --host an https address.`);
    else if (made.why === "too-large" || made.why === "over-hat") console.log(`${BAD} ${made.words[0].toLowerCase()}${made.words.slice(1)}`);
    else console.log(`${BAD} ${path} can't be an item's model: ${made.why === "no-shape" ? "it has no shape to measure" : modelWhy(made.why)}.`);
    return 1;
  }
  const hash = made.files.model.sha256;
  const input = itemWithFiles(made.item, filesAt(host, made.files));
  const selling = sellingFrom();
  if (selling === "refused") return 1;
  if (selling) input.sale = selling;
  if (!buildItem({ ...input, now: 0, maker: "0".repeat(64) })) {
    console.log(`${BAD} that doesn't make an item: its name must be lower-case letters, digits and hyphens, and --host an https address.`);
    return 1;
  }
  const files = flag("files");
  if (files) {
    mkdirSync3(files, { recursive: true });
    copyFileSync(path, `${files.replace(/\/$/, "")}/${hash}.glb`);
  }
  const text2 = `${JSON.stringify(input, null, 2)}
`;
  const outPath = flag("out");
  if (outPath) writeFileSync3(outPath, text2);
  else process.stdout.write(text2);
  const say = outPath ? console.log : console.error;
  say(`${OK} ${title}: ${made.size.join(" \xD7 ")} m, ${made.count.triangles} triangles, ${made.count.meshes} meshes, ${made.count.materials} materials${made.count.animations.length ? `, animations: ${made.count.animations.join(", ")}` : ""}${made.item.tints?.length ? `, colours a holder may choose: ${made.item.tints.map((t) => t.slot).join(", ")}` : ""}`);
  say(`  Its file must be served at ${input.model.url}${files ? ` (copied to ${files}/${hash}.glb)` : ""}, with Access-Control-Allow-Origin: *. Every world that allows the item fetches it from there.`);
  say(`  Then: nswp validate ${outPath ?? "<this description>"} --model ${path}, nswp sign-item ${outPath ?? "<this description>"} --key-file <your key>, and nswp publish. Edit the description first if it sits, is worn or does something.`);
  say(`  In a world made from the template, nswp is node vendor/nswp/nswp-cli.js, and its own way is: npm run try-item -- ${outPath ?? "<this description>"}, then npm run sign-item -- ${outPath ?? "<this description>"}.`);
  const guessed = heldGuessed(parseItem({ ...buildItem({ ...input, now: 0, maker: "0".repeat(64) }), pubkey: "0".repeat(64), id: "0".repeat(64), sig: "0".repeat(128) }));
  if (guessed) say(`${WARN} ${guessed}`);
  if (input.sale) {
    say(`${OK} ${saleWords(input.sale)}`);
    const least = leastSalePrice(input.sale);
    if (input.sale.sats < least) say(`${WARN} the selling service may refuse a price this small until ecash: over Lightning today it sells at ${least.toLocaleString("en-US")} sats or more.`);
    if (input.sale.shop !== void 0)
      say(`  A shop's share is yours to offer or not (BitPortal suggests 10%). A shop is paid only where the world it was bought in is let be one and stocks it; otherwise that share is yours.`);
    say(`  It isn't for sale until it is registered with the selling service: that is "Sell this" on your sign-in address, not this command.`);
    say(`  Signing it again changes its note, and a sale holds to the note registered: register it again after any change.`);
  }
  return 0;
}
function issuersFor() {
  const key = flag("issuer");
  const service = flag("service");
  return key && service ? [{ name: "A sandbox", service: service.replace(/\/$/, ""), pubkey: key }] : RECEIPT_ISSUERS;
}
function sellingFrom() {
  const asked = ["price", "days", "shop", "terms"].filter((f) => has(f));
  if (!asked.length) return null;
  const no2 = (words) => (console.log(`${BAD} ${words}`), "refused");
  if (!has("price")) return no2(`--${asked[0]} goes with --price: a thing is sold at a price, in whole sats.`);
  const sandbox = !!(flag("issuer") && flag("service"));
  if (sandbox && RECEIPT_ISSUERS.some((i) => i.pubkey === flag("issuer"))) return no2("--issuer is for a sandbox's service, never one the kit believes.");
  if (!SELLING_OPEN && !sandbox) return no2("Selling isn't open yet: nothing is sold through a platform until the owner opens it. A trial against a sandbox may pass --issuer <its key> --service <its address>.");
  const termsPath = flag("terms");
  if (!termsPath) return no2("--terms <file> is the platform's own signed terms note: what it takes, and the service it sells through. Nothing is fixed in the kit.");
  let termsNote;
  try {
    termsNote = JSON.parse(readFileSync4(termsPath, "utf8"));
  } catch {
    return no2(`${termsPath} couldn't be read as a signed note.`);
  }
  const terms = readPlatformTerms(termsNote, { issuers: issuersFor() });
  if (!terms.ok) {
    const why = { "not-terms": "isn't a platform's terms note (bitunlock:platform-terms:v1, with its rate and policy)", "not-signed": "isn't signed by the platform", "unknown-service": "binds a selling service the kit doesn't believe", withdrawn: "has been withdrawn by its platform: it takes no new things" }[terms.why];
    return no2(`${termsPath} ${why}.`);
  }
  const sats = Number(flag("price"));
  const days = flag("days") === void 0 ? void 0 : Number(flag("days"));
  const shopPercent = flag("shop") === void 0 ? void 0 : Number(flag("shop"));
  const made = saleFromTerms(terms.terms, { sats, ...days !== void 0 ? { days } : {}, ...shopPercent !== void 0 ? { shopPercent } : {} });
  if (!made.ok) {
    const why = {
      "not-a-price": "--price is a whole number of sats, 1 or more.",
      "not-a-term": "--days is a whole number of days, 1 to 36,500.",
      "not-a-shop": "--shop is a percent of the price, more than 0, to two places at most.",
      "shop-over-terms": `--shop is more than the platform's terms let a shop be offered (${(terms.terms.placeMax ?? 0) / 100}%).`,
      "no-maker-share": "that leaves you nothing: the platform's and a shop's shares would be the whole price."
    }[made.why];
    return no2(why);
  }
  return made.sale;
}
function signItem(inputPath) {
  const keyFile = flag("key-file");
  if (!keyFile) {
    console.log(`${BAD} --key-file is required`);
    return 1;
  }
  const read = JSON.parse(readFileSync4(inputPath, "utf8"));
  const inputs = Array.isArray(read) ? read : [read];
  const outPath = flag("out");
  const outDir = flag("out-dir");
  if (inputs.length > 1 && !outDir) {
    console.log(`${BAD} a list of items needs --out-dir: each is written to <d>.event.json there`);
    return 1;
  }
  const key = readKey(keyFile);
  const now = Date.now() / 1e3;
  for (const input of inputs) {
    const problems = itemProblems(input);
    const made = problems.errors.length ? null : buildItem({ ...input, now, maker: getPublicKey(key) });
    const event = made ? finalizeEvent(made, key) : null;
    const item = parseItem(event);
    if (!event || !item) {
      console.log(`${BAD} ${typeof input?.d === "string" ? input.d : "an item"} can't be signed as it stands. Nothing was signed:`);
      printIssues(problems.errors, problems.warnings);
      return 1;
    }
    const tell = outDir || outPath ? console.log : console.error;
    for (const w of problems.warnings) tell(`  ${WARN} ${w.message} ${dim(`[${w.code}]`)}`);
    const text2 = `${JSON.stringify(event, null, 2)}
`;
    const to = outDir ? `${outDir.replace(/\/$/, "")}/${item.d}.event.json` : outPath;
    const guessed = heldGuessed(item);
    if (guessed) (to ? console.log : console.error)(`${WARN} ${guessed}`);
    if (to) {
      writeFileSync3(to, text2);
      console.log(`${OK} Signed ${item.id.slice(0, 14)}\u2026:${item.d} \u2192 ${to}`);
    } else process.stdout.write(text2);
    for (const line of addressLines(ITEM_KIND, event.pubkey, item.d)) tell(line);
  }
  return 0;
}
function signWorld(inputPath) {
  const keyFile = flag("key-file");
  if (!keyFile) {
    console.log(`${BAD} --key-file is required`);
    return 1;
  }
  const input = JSON.parse(readFileSync4(inputPath, "utf8"));
  const misnamed = worldFieldIssue(input);
  if (misnamed) {
    console.log(`${BAD} ${inputPath}: ${misnamed} Nothing was signed.`);
    return 1;
  }
  const owed = doorPictureOwed(input);
  if (owed) {
    console.log(
      owed === "pano" ? `${BAD} ${input.d} has no 360\xB0 picture for doors to show ("previews", type "pano"), and a world must have one. Take it from where a visitor arrives (capturePanorama in nswp-sdk/three, or NSWP.capturePreview in another engine), then sign.` : `${BAD} ${input.d} has no picture for doors to show ("previews"), and a world must have one: for a place that is only a web page, an ordinary picture (type "flat") will do.`
    );
    return 1;
  }
  if (softPictureMissing(input))
    console.log(`${WARN} ${input.d} has no small, soft copy of its 360\xB0 picture ("previews", type "pano-soft", at most 256x128 and 16 KB, from the same capture). It is signed without one: a hall of doors shows its door as water until one is given.`);
  const listed = itemListsIssue(input);
  if (listed) {
    console.log(`${BAD} ${input.d}: ${listed}`);
    return 1;
  }
  const stocked = stockIssue(input);
  if (stocked) {
    console.log(`${BAD} ${input.d}: ${stocked}`);
    return 1;
  }
  const shown = worldMediaIssue(input);
  if (shown) {
    console.log(`${BAD} ${input.d}: ${shown} Nothing was signed. \`nswp world-file <file> --host <address>\` writes an entry that holds up.`);
    return 1;
  }
  const event = finalizeEvent(buildWorldEvent(input), readKey(keyFile));
  const r = parseWorldEvent(event, { requireSigned: true });
  if (!r.ok) {
    printIssues(r.errors, r.warnings);
    return 1;
  }
  const text2 = `${JSON.stringify(event, null, 2)}
`;
  const outPath = flag("out");
  if (outPath) {
    writeFileSync3(outPath, text2);
    console.log(`${OK} Signed ${input.d} \u2192 ${outPath}`);
  } else process.stdout.write(text2);
  printIssues([], r.warnings);
  if (discoveryOf(r.value) === "doors") {
    const say = outPath ? console.log : console.error;
    say(`${OK} ${input.d} is found only through doors: left out of search, feeds, ranked halls, starter sets, shops and lists by other keys; shown through a door that names it, lists by your own key, a visitor's Saved Doors and history, and its exact address.`);
    say(dim(`    It is your wish, which compliant clients keep, not secrecy: the announcement is public on relays. A world closed to people is by invitation ("byInvitation").`));
  }
  return 0;
}
function worldCoordinate2(s) {
  if (s.startsWith("naddr1")) {
    const p = decodeNaddr(s);
    if (p.kind !== WORLD_KIND) throw new Error(`${s.slice(0, 24)}\u2026 is not a world (kind ${p.kind})`);
    return coordinate(p);
  }
  return s;
}
function signWorldList(which, world, people) {
  const keyFile = flag("key-file");
  const scope = which === "block" ? "user-deny" : which === "allow" ? "user-allow" : null;
  if (!scope || !world || !keyFile) {
    console.log(`${BAD} usage: nswp sign-world-list <block|allow> <world: naddr or 37300:<key>:<d>> [people: npub or hex ...] --key-file <path> [--out <file>]`);
    return 1;
  }
  let subject;
  try {
    subject = worldCoordinate2(world);
  } catch (e) {
    console.log(`${BAD} ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
  if (!subject.startsWith(`${WORLD_KIND}:`) || !isListSubject(subject)) {
    console.log(`${BAD} ${world} is not a world: give its naddr, or 37300:<the key that announced it>:<its d>.`);
    return 1;
  }
  const keys = [];
  for (const p of people.flatMap((x) => x.split(",")).map((x) => x.trim()).filter(Boolean)) {
    let key = p;
    try {
      if (p.startsWith("npub1")) key = decodeNpub(p);
    } catch {
      key = "";
    }
    if (!/^[0-9a-f]{64}$/.test(key)) {
      console.log(`${BAD} ${p.slice(0, 24)} is not a person's key (npub, or 64 lowercase hex).`);
      return 1;
    }
    keys.push(key);
  }
  const template = ownerListTemplate({ scope, subject, people: keys, createdAt: Math.floor(Date.now() / 1e3) });
  if (!template) {
    console.log(`${BAD} A list may name at most ${OWNER_LIST_LIMITS.write} people.`);
    return 1;
  }
  const secret = readKey(keyFile);
  const event = finalizeEvent(template, secret);
  const read = readOwnerList(event, { root: [getPublicKey(secret)] });
  if (!read.ok) {
    console.log(`${BAD} The list didn't read back (${read.reason}).`);
    return 1;
  }
  const text2 = `${JSON.stringify(event, null, 2)}
`;
  const outPath = flag("out");
  if (outPath) writeFileSync3(outPath, text2);
  else process.stdout.write(text2);
  const who = read.entries.length === 1 ? "1 person" : `${read.entries.length} people`;
  console.error(`${OK} ${scope === "user-deny" ? "Block" : "Guest"} list for ${subject}: ${who}${outPath ? ` \u2192 ${outPath}` : ""}`);
  console.error(`${WARN} Anyone can read this list.${scope === "user-deny" ? " A block list shows whom you blocked." : " A guest list shows who is invited."}`);
  console.error(`${WARN} It counts only where the world's own manifest names ${getPublicKey(secret).slice(0, 12)}\u2026 in "keepers". It replaces the list before it: whoever isn't named on it is no longer on it.`);
  return 0;
}
function signList(inputPath) {
  const keyFile = flag("key-file");
  if (!keyFile) {
    console.log(`${BAD} --key-file is required`);
    return 1;
  }
  const input = JSON.parse(readFileSync4(inputPath, "utf8"));
  if (typeof input.d !== "string" || typeof input.title !== "string" || !Array.isArray(input.worlds)) {
    console.log(`${BAD} A list needs "d", "title" and "worlds" (an array of world addresses).`);
    return 1;
  }
  const worlds2 = input.worlds.map(worldCoordinate2);
  const event = finalizeEvent(buildListEvent({ ...input, worlds: worlds2 }), readKey(keyFile));
  const r = parseListEvent(event, { requireSigned: true });
  if (!r.ok) {
    printIssues(r.errors, r.warnings);
    return 1;
  }
  if (r.value.worlds.length !== new Set(worlds2).size) {
    console.log(`${BAD} ${new Set(worlds2).size - r.value.worlds.length} of the worlds are not world addresses (37300:<pubkey>:<d>, or an naddr).`);
    return 1;
  }
  const text2 = `${JSON.stringify(event, null, 2)}
`;
  const outPath = flag("out");
  if (outPath) {
    writeFileSync3(outPath, text2);
    console.log(`${OK} Signed "${r.value.title}" (${r.value.worlds.length} world${r.value.worlds.length === 1 ? "" : "s"}) \u2192 ${outPath}`);
    console.log(`  Once published, this is the address people follow it by:`);
    console.log(`  ${encodeNaddr({ kind: CURATION_SET_KIND, pubkey: event.pubkey, identifier: input.d, relays: relaysArg().slice(0, 3) })}`);
  } else process.stdout.write(text2);
  printIssues([], r.warnings);
  return 0;
}
function signLayout(inputPath) {
  const keyFile = flag("key-file");
  if (!keyFile) {
    console.log(`${BAD} --key-file is required`);
    return 1;
  }
  const input = JSON.parse(readFileSync4(inputPath, "utf8"));
  if (typeof input.d !== "string" || !input.d || !Array.isArray(input.items)) {
    console.log(`${BAD} A layout needs "d" and "items" (an array of placements).`);
    return 1;
  }
  const template = buildLayoutEvent(input);
  const r = parseLayoutEvent(template);
  if (!r.ok || r.warnings.length || r.value.items.length !== input.items.length) {
    printIssues(r.ok ? [] : r.errors, r.warnings);
    console.log(`${BAD} Part of this layout would not be drawn. Nothing was signed.`);
    return 1;
  }
  const event = finalizeEvent(template, readKey(keyFile));
  const text2 = `${JSON.stringify(event, null, 2)}
`;
  const outPath = flag("out");
  if (outPath) {
    writeFileSync3(outPath, text2);
    console.log(`${OK} Signed the layout "${input.title ?? input.d}" (${input.items.length} placement${input.items.length === 1 ? "" : "s"}) \u2192 ${outPath}`);
  } else process.stdout.write(text2);
  return 0;
}
async function worlds() {
  const json = has("json");
  const relays = relaysArg();
  const skip = /* @__PURE__ */ new Set();
  const notOn = flag("not-on");
  if (notOn) {
    const file = JSON.parse(readFileSync4(notOn, "utf8"));
    const l = parseListEvent(file?.set ?? file);
    if (!l.ok) {
      printIssues(l.errors, l.warnings);
      return 1;
    }
    for (const w of l.value.worlds) skip.add(w);
  }
  const res = await queryRelays(relays, { kinds: [WORLD_KIND], limit: 500 }, 6e3);
  const rows = [];
  const all = latestAddressable(res.events).sort((a, b) => b.created_at - a.created_at);
  const events = gathered(all, "feed");
  const doorsOnly = all.length - events.length;
  for (const e of events) {
    const w = parseWorldEvent(e);
    if (!w.ok || !w.value.coordinate || skip.has(w.value.coordinate) || w.value.status === "retired") continue;
    let verified2 = null;
    if (has("verify")) {
      const m = await fetchManifest(w.value.url);
      verified2 = m.manifest ? verifyOrigin(w.value, m.manifest, m.url).verified : false;
    }
    const naddr = encodeNaddr({ kind: WORLD_KIND, pubkey: e.pubkey, identifier: w.value.d, relays: relays.slice(0, 3) });
    rows.push({ coordinate: w.value.coordinate, title: w.value.title, url: w.value.url, announced: new Date(e.created_at * 1e3).toISOString().slice(0, 10), verified: verified2, naddr });
    if (!json) {
      const mark = verified2 === null ? " " : verified2 ? OK : WARN;
      console.log(`${mark} ${bold(w.value.title)} ${dim(w.value.url)}`);
      console.log(dim(`    ${new Date(e.created_at * 1e3).toISOString().slice(0, 10)}  ${verified2 === null ? "" : verified2 ? "verified  " : "not verified  "}${w.value.coordinate}`));
    }
  }
  if (json) console.log(JSON.stringify({ relays: res.relays, worlds: rows, foundOnlyThroughDoors: doorsOnly }, null, 2));
  else {
    console.log(`
${rows.length} world${rows.length === 1 ? "" : "s"}${notOn ? " not on that list" : ""}. ${has("verify") ? "" : dim("Add --verify to check each site vouches for its announcement.")}`);
    if (doorsOnly) console.log(dim(`${doorsOnly} more ${doorsOnly === 1 ? "is" : "are"} found only through doors, so left out: ${doorsOnly === 1 ? "its maker asks" : "their makers ask"} not to be listed by anyone else.`));
  }
  return 0;
}
async function publish(path) {
  const event = JSON.parse(readFileSync4(path, "utf8"));
  if (!verifyEvent(event)) {
    console.log(`${BAD} ${path} is not a validly signed event.`);
    return 1;
  }
  const relays = [...new Set(relaysArg())];
  const said2 = await Promise.all(relays.map(async (relay) => ({ relay, answer: (await publishEvent([relay], event)).relays[relay] ?? "timeout" })));
  for (const { relay, answer } of said2) console.log(`  ${answer === "ok" ? OK : BAD} ${relay} ${dim(answer === "timeout" ? "no answer" : answer)}`);
  const took = said2.filter((s) => s.answer === "ok").map((s) => s.relay);
  const without = said2.filter((s) => s.answer !== "ok").map((s) => s.relay);
  if (!took.length) {
    console.log(`
${BAD} No relay took it: nothing is published.`);
    return 1;
  }
  console.log(`
${without.length ? WARN : OK} On ${took.length} of ${said2.length} ${said2.length === 1 ? "relay" : "relays"}.${without.length ? ` Not on ${without.join(", ")}.` : ""}`);
  if (took.length === 1) console.log(`  ${took[0]} is the only one: while it is away, nobody finds this. Publish it again${flag("relays") ? ", or name more relays" : ""}.`);
  return 0;
}
var WORLD_FILE_TYPES = { png: "png", webp: "webp", jpg: "jpeg", jpeg: "jpeg", mp4: "mp4", webm: "webm", glb: "glb" };
function worldFile(path) {
  const host = flag("host");
  if (!host || !/^https:\/\/[^/]+\/(.*\/)?$/.test(host)) {
    console.log(`${BAD} --host is required: the https address the file will be served from, ending in /`);
    return 1;
  }
  const ext = (/\.([a-z0-9]+)$/i.exec(path)?.[1] ?? "").toLowerCase();
  const type = WORLD_FILE_TYPES[ext];
  if (!type) {
    console.log(`${BAD} ${path}: a world's file is a png, webp, jpeg, mp4, webm or (for a 3D logo) glb`);
    return 1;
  }
  const logo = has("logo") || type === "glb";
  if (logo && (type === "jpeg" || type === "mp4" || type === "webm")) {
    console.log(`${BAD} a logo is a png or webp (transparency allowed), or a glb for a 3D one`);
    return 1;
  }
  let bytes;
  try {
    bytes = new Uint8Array(readFileSync4(path));
  } catch {
    console.log(`${BAD} ${path} couldn't be read`);
    return 1;
  }
  const hash = bytesToHex(sha256(bytes));
  const url = `${host}${hash}.${ext === "jpg" ? "jpeg" : ext}`;
  const video = type === "mp4" || type === "webm";
  const said2 = flag("size");
  const size = video ? said2 && /^(\d{1,5})x(\d{1,5})$/.exec(said2) ? said2.split("x").map(Number) : null : type === "glb" ? null : pictureSize(bytes);
  if (video && !size) {
    console.log(`${BAD} a clip's size can't be read from its file here: give it as --size 1920x1080`);
    return 1;
  }
  if (type !== "glb" && !size) {
    console.log(`${BAD} ${path}: its size couldn't be read; is it really a ${type}?`);
    return 1;
  }
  const checked = checkWorldFileBytes({ type, sha256: hash }, bytes, logo ? "logo" : "media");
  if (!checked.ok) {
    console.log(`${BAD} ${path}: ${checked.message}`);
    return 1;
  }
  const entry = type === "glb" ? { url, type, sha256: hash } : logo ? { url, type, sha256: hash, width: size[0], height: size[1] } : { url, type, sha256: hash, width: size[0], height: size[1], alt: (flag("alt") ?? "").trim() };
  const key = type === "glb" ? "logoModel" : logo ? "logo" : "media";
  const issue = worldMediaIssue(key === "media" ? { media: [entry] } : { [key]: entry });
  if (issue) {
    console.log(`${BAD} ${path}: ${issue}`);
    return 1;
  }
  if (key === "media" && !entry.alt) console.error(`${WARN} it has no words for those who can't see it: --alt "what it shows"`);
  const files = flag("files");
  if (files) {
    mkdirSync3(files, { recursive: true });
    copyFileSync(path, `${files.replace(/\/$/, "")}/${hash}.${ext === "jpg" ? "jpeg" : ext}`);
  }
  console.error(`${OK} for its WorldInput, ${key === "media" ? "one of" : "as"} "${key}"${key === "media" ? " (in the order they are shown, at most 12)" : ""}; served at ${url}`);
  process.stdout.write(`${JSON.stringify(entry, null, 2)}
`);
  return 0;
}
async function main() {
  const [cmd, arg] = positional;
  switch (cmd) {
    case "check":
      if (arg) return check(arg);
      break;
    case "validate":
      if (arg) return validateFile(arg);
      break;
    case "keygen":
      if (arg) return keygen(arg);
      break;
    case "sign-world":
      if (arg) return signWorld(arg);
      break;
    case "world-file":
      if (arg) return worldFile(arg);
      break;
    case "sign-list":
      if (arg) return signList(arg);
      break;
    case "sign-world-list":
      return signWorldList(arg, positional[2], positional.slice(3));
    case "sign-layout":
      if (arg) return signLayout(arg);
      break;
    case "make-item":
      if (arg) return makeItem2(arg);
      break;
    case "sign-item":
      if (arg) return signItem(arg);
      break;
    case "worlds":
      return worlds();
    case "publish":
      if (arg) return publish(arg);
      break;
    case "address":
      if (arg) return address(arg);
      break;
    case "music": {
      const work = positional[2];
      if (!work) break;
      const world = flag("world") ?? ".";
      const num4 = (k) => flag(k) === void 0 ? void 0 : Number(flag(k));
      const r = arg === "add" ? await musicAdd(work, { world, ...flag("from") ? { from: flag("from") } : {}, update: has("update") }) : arg === "check" ? musicCheckAll(work, world) : arg === "make" && has("repin") ? musicRepin(work, world, flag("kit")) : arg === "make" && has("pieces") ? musicPieces(work, { world }) : arg === "make" ? await musicMake(work, { world, ...flag("kit") ? { kit: flag("kit") } : {}, ...num4("bitrate") !== void 0 ? { bitrate: num4("bitrate") * 1e3 } : {}, ...num4("workers") !== void 0 ? { workers: num4("workers") } : {}, say: (line) => console.log(`  ${line}`) }) : null;
      if (!r) break;
      for (const line of r.said) console.log(`${r.ok ? OK : BAD} ${line}`);
      return r.ok ? 0 : 1;
    }
    case "version":
    case void 0:
      if (has("version") || cmd === "version") {
        console.log(VERSION);
        return 0;
      }
  }
  console.log(`nswp ${VERSION}

  nswp check <url> [--relays wss://a,wss://b] [--json]   check a world: manifest, CORS, announcements, verification
  nswp validate <file.json> [--model <file.glb>]          validate a world event, list, manifest, portal, item, or an item's description
                                                          (with --model, its model too: hash, budget and size)
  nswp keygen <key-file>                                  create a publisher key (hex, mode 600)
  nswp sign-world <input.json> --key-file <f> [--out f]   sign a world announcement from a WorldInput file
  nswp world-file <file> --host <https://\u2026/> [--logo] [--alt words] [--size WxH] [--files dir]
                                                          a world's logo, picture or clip, hashed and checked, as an entry for its
                                                          WorldInput ("logo", "logoModel" or "media")
  nswp sign-list <input.json> --key-file <f> [--out f]    sign a list of worlds: { "d", "title", "description", "worlds": [addresses] }
  nswp sign-world-list <block|allow> <world> [people...] --key-file <f> [--out f]
                                                          sign a world owner's whole list of who is kept out or let in (anyone can read it)
  nswp sign-layout <home.json> --key-file <f> [--out f]   sign a home's layout, and nothing beside it
  nswp make-item <model.glb> --title <name> --host <https://\u2026/> [--kind held|placed|worn] [--d name] [--summary words] [--out f] [--files dir]
                 [--price sats --terms f [--days n] [--shop percent]]  sell it through a platform (closed until selling is open)
                                                          describe an item from a model made in any tool (NSWP-17)
  nswp sign-item <input.json> --key-file <f> [--out f | --out-dir d] [--relays ...]
                                                          sign an item's description, or a list of them (NSWP-17), and say its address
  nswp address <event.json> [--relays ...]                the coordinate and naddr of a signed item, world or list
  nswp worlds [--verify] [--not-on <list.json>] [--json]  every world announced on the relays, newest first
  nswp publish <event.json> [--relays ...]                publish a signed event, and say which relays took it
  nswp music add <work> [--world dir] [--from dir] [--update]
                                                          a work of the Thesaurus Musicae Sacrae into the world's music/<work>/,
                                                          pinned, its soundfonts checked, read as a performance (NSWP-18)
  nswp music make <work> [--world dir] [--bitrate kbit/s] [--workers n] [--kit dir]
                                                          each singer's part made once, here, into music/<work>/parts/ (Opus in
                                                          WebM, pinned in parts.json, in pieces), so visitors fetch them instead
                                                          of waiting, and hear each from its opening while the rest comes
  nswp music make <work> --pieces [--world dir]          pin parts already made in pieces, from their files as they are
  nswp music make <work> --repin [--world dir] [--kit dir]
                                                          its made parts, as they are, pinned to the engine files that make
                                                          them (only where those files made them, byte for byte)
  nswp music check <work> [--world dir]                  whether its files, and any made parts, still match their pins, every
                                                         performer has its notes and every singer its words ("rests": true for
                                                         one that rests the whole work), and a served work fits the first one's
                                                         cast (world.json "musicCast": "every" to skip, "singers" for the choir alone)`);
  return cmd ? 1 : 0;
}
main().then(
  (code) => process.exit(code),
  (err) => {
    console.error(red(err instanceof Error ? err.message : String(err)));
    process.exit(2);
  }
);
