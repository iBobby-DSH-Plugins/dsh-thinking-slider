window.__ModuleLoader__.load({
	id: "dsh-thinking-slider",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		// \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		let react = require("react");
		react = __toESM(react, 1);
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react_jsx_runtime = require("react/jsx-runtime");
		let react_dom = require("react-dom");
		// node_modules/.pnpm/fuzzysort@4.0.2/node_modules/fuzzysort/fuzzysort.js
		function single(search, target) {
			if (!search || !target) return null;
			let query = getQuery(search);
			if (!isPrepared(target)) target = getPrepared(target);
			if ((query.bitflags & target._bitflags) !== query.bitflags) return null;
			let result = !query.hasSpace && query.lowerCodes.length === 2 ? algorithm2(query, target) : algorithm(query, target);
			return result && materialize(result);
		}
		function go(search, targets, options) {
			if (targets instanceof SnapshotTargets) return goSnapshot(search, targets, options);
			let key = options?.key;
			let keys = !key && options?.keys;
			let firstTarget = targets[0];
			if (!key && !keys && typeof firstTarget === "object" && firstTarget !== null && !isPrepared(firstTarget)) throw new Error("fuzzysort: key or keys is required when searching object targets");
			if (!search) return all(targets, options);
			let query = getQuery(search);
			if (keys) return goKeys(query, targets, options);
			let searchBitflags = query.bitflags;
			let twoChar = !query.hasSpace && query.lowerCodes.length === 2;
			let threshold = denormalizeScore(options?.threshold ?? .5);
			let limit = getLimit(options);
			let scoreFn = options?.scoreFn;
			let resultCount = 0;
			let limited = 0;
			let getter = key && makeGetter(key);
			for (let i = 0; i < targets.length; i++) {
				let obj = targets[i];
				let target = key ? getter === null ? obj[key] : getter(obj) : obj;
				if (!target) continue;
				if (!isPrepared(target)) target = getPrepared(target);
				if ((searchBitflags & target._bitflags) !== searchBitflags) continue;
				let result = twoChar ? algorithm2(query, target) : algorithm(query, target);
				if (result === null) continue;
				let resultScore = result._score;
				if (scoreFn) {
					result = materialize(result, key ? obj : void 0);
					resultScore = scoreFn(result);
					if (!resultScore) continue;
					result._score = resultScore = denormalizeScore(resultScore);
				}
				if (resultScore < threshold) continue;
				let room = resultCount < limit;
				if (room) resultCount++;
				else {
					limited++;
					if (resultScore <= heap.peek()._score) continue;
				}
				if (!scoreFn) result = materialize(result, key ? obj : void 0);
				room ? heap.add(result) : heap.replaceTop(result);
			}
			return finishResults(resultCount, limited);
		}
		function highlight(result, open = "<b>", close = "</b>", threshold = .5) {
			let callback = typeof open === "function" ? open : null;
			let target = result.target;
			if (result._bestKeyScore !== void 0 && normalizeScore(result._score) < normalizeScore(result._bestKeyScore) * threshold) return callback ? [target] : target;
			let raw = result._indexes;
			let indexes = raw === void 0 ? result.indexes : raw.slice(0, raw.len ?? raw.length).sort((a, b) => a - b);
			if (!indexes.length) return callback ? [target] : target;
			let output = callback ? [] : "";
			let lastIndex = 0;
			let matchI = 0;
			for (let i = 0; i < indexes.length;) {
				let start = indexes[i++];
				let end = start + 1;
				while (indexes[i] === end) {
					i++;
					end++;
				}
				let before = target.slice(lastIndex, start);
				let match = target.slice(start, end);
				if (callback) output.push(before, callback(match, matchI++));
				else output += before + open + match + close;
				lastIndex = end;
			}
			if (callback) output.push(target.slice(lastIndex));
			else output += target.slice(lastIndex);
			return output;
		}
		function score(result) {
			let value = result.score;
			return value === void 0 ? normalizeScore(result._score) : value;
		}
		function remap(mappings) {
			for (let char in mappings) {
				remappings[char] = mappings[char];
				if (char.charCodeAt(0) < 128) customAsciiRemappings = true;
			}
			cleanup();
		}
		function prepare(target) {
			return prepTarget(target);
		}
		function snapshot(targets, options) {
			return new SnapshotTargets(targets, options);
		}
		function cleanup() {
			targetCache.clear();
			searchCache.clear();
			heap.clear();
			simpleMatch = [];
			strictMatch = [];
			seen = [];
			seenAt = [];
			changes = [];
			partials = [];
			spaceScores = [];
			partIndexes = [];
			winnerIndexes = [];
			winnerScores = [];
			winnerKeys = [];
			keyTargets = [];
			keyResults = [];
			candidateBitOffsets = [];
			seenGeneration = 0;
		}
		function goSnapshotValues(search, snapshot, options, singleChar) {
			let targets = snapshot._targets;
			let objects = snapshot._objects;
			let threshold = denormalizeScore(options?.threshold ?? .5);
			let limit = getLimit(options);
			let scoreFn = options?.scoreFn;
			let searchLen = search.lowerCodes.length;
			let shortSearch = !search.hasSpace && searchLen <= 3;
			let twoChar = !search.hasSpace && searchLen === 2;
			let rows = snapshot._candidateRows;
			let rowsLength = snapshot._candidateLength;
			let matchedRows = snapshot._rows;
			let matchedCount = 0;
			let resultCount = 0;
			let limited = 0;
			for (let n = 0; n < rowsLength; n++) {
				let i = rows === null ? n : rows[n];
				let target = targets[i];
				if (target === noTarget || (search.bitflags & target._bitflags) !== search.bitflags) continue;
				let targetShort = shortSearch && target.target.length < 65535;
				let cutoff = !scoreFn && threshold === -INF && resultCount >= limit ? heap.peek()._score : -INF;
				let result;
				if (singleChar && targetShort) result = algorithm1(search, target, snapshot._first, i);
				else if (twoChar && targetShort) {
					let start = snapshot._offsets[i];
					let end = snapshot._offsets[i + 1];
					result = algorithm2(search, target, snapshot._beginnings, start, end, cutoff);
				} else if (twoChar) result = algorithm2(search, target, null, 0, 0, cutoff);
				else if (targetShort) {
					let start = snapshot._offsets[i];
					let end = snapshot._offsets[i + 1];
					result = algorithm(search, target, false, false, false, true, snapshot._beginnings, start, end, cutoff);
				} else result = algorithm(search, target, false, false, false, true, null, 0, 0, cutoff);
				if (result === null) continue;
				matchedRows[matchedCount++] = i;
				if (result === prunedMatch) {
					limited++;
					continue;
				}
				let resultScore = result._score;
				if (scoreFn) {
					result = materialize(result, objects?.[i]);
					resultScore = scoreFn(result);
					if (!resultScore) continue;
					result._score = resultScore = denormalizeScore(resultScore);
				}
				if (resultScore < threshold) continue;
				let room = resultCount < limit;
				if (room) resultCount++;
				else {
					limited++;
					if (resultScore <= heap.peek()._score) continue;
				}
				if (objects && !scoreFn) result = materialize(result, objects[i]);
				room ? heap.add(result) : heap.replaceTop(result);
			}
			snapshot._matchedRowsLen = matchedCount;
			return finishResults(resultCount, limited, !objects && !scoreFn && materialize);
		}
		function goSnapshot(search, snapshot, options) {
			if (options?.key || options?.keys) throw new Error("fuzzysort: key/keys must be provided to snapshot(), not go()");
			snapshot._finish();
			if (!search) return allSnapshot(snapshot, options);
			let query = getQuery(search);
			let backtrack = snapshot._backtrack(query, options);
			if (backtrack) return backtrack;
			snapshot._beginSearch(query);
			try {
				let results;
				if (snapshot._mode < 2) {
					let searchLen = query.lowerCodes.length;
					let code = query.lowerCodes[0];
					results = goSnapshotValues(query, snapshot, options, searchLen === 1 && code >= 97 && code <= 122);
				} else results = goKeys(query, snapshot._objects, options, snapshot);
				snapshot._endSearch(query);
				snapshot._remember(query, results, options);
				return results;
			} catch (error) {
				snapshot._resetSearch();
				throw error;
			}
		}
		function goKeys(query, objects, options, snapshot) {
			let indexed = snapshot !== void 0;
			let keys = indexed ? null : options.keys;
			let getters = indexed ? null : keys.map(makeGetter);
			let targets = indexed ? snapshot._targets : null;
			let keysLength = indexed ? snapshot._keysLength : keys.length;
			let searchBitflags = query.bitflags;
			let hasSpace = query.hasSpace;
			let spaceCount = query.parts.length;
			let threshold = denormalizeScore(options?.threshold ?? .5);
			let limit = getLimit(options);
			let searchLen = query.lowerCodes.length;
			let short = indexed && !hasSpace && searchLen <= 3;
			let twoChar = !hasSpace && searchLen === 2;
			let code = query.lowerCodes[0];
			let singleChar = short && searchLen === 1 && code >= 97 && code <= 122;
			let scoreFn = options?.scoreFn;
			let deferMaterialization = indexed && !scoreFn && (limit !== INF || threshold > -INF);
			let rows = indexed ? snapshot._candidateRows : null;
			let rowsLength = indexed ? snapshot._candidateLength : objects.length;
			let matchedRows = indexed ? snapshot._rows : null;
			let matchedCount = 0;
			let resultCount = 0;
			let limited = 0;
			outer: for (let n = 0; n < rowsLength; n++) {
				let i = rows === null ? n : rows[n];
				let row = i * keysLength;
				if (indexed) {
					if ((searchBitflags & snapshot._bitflags[i]) !== searchBitflags) continue;
				} else {
					let obj = objects[i];
					let keysBitflags = 0;
					for (let k = 0; k < keysLength; k++) {
						let target = getters[k] === null ? obj[keys[k]] : getters[k](obj);
						if (!target) target = noTarget;
						else if (!isPrepared(target)) target = getPrepared(target);
						keyTargets[k] = target;
						keysBitflags |= target._bitflags;
					}
					if ((searchBitflags & keysBitflags) !== searchBitflags) continue;
				}
				if (hasSpace) for (let s = 0; s < spaceCount; s++) {
					spaceScores[s] = winnerScores[s] = -INF;
					winnerKeys[s] = -1;
				}
				for (let k = 0; k < keysLength; k++) {
					let target = indexed ? targets[row + k] : keyTargets[k];
					if (target === noTarget) {
						keyResults[k] = noTarget;
						continue;
					}
					if (hasSpace && indexed) {
						let possible = false;
						for (let s = 0; s < spaceCount; s++) {
							let partBitflags = query.parts[s].bitflags;
							if ((partBitflags & target._bitflags) === partBitflags) {
								possible = true;
								break;
							}
						}
						if (!possible) {
							keyResults[k] = noTarget;
							continue;
						}
					} else if (!hasSpace && (searchBitflags & target._bitflags) !== searchBitflags) {
						keyResults[k] = noTarget;
						continue;
					}
					let match;
					if (indexed) {
						let valueRow = row + k;
						let targetShort = short && target.target.length < 65535;
						if (singleChar && targetShort) match = algorithm1(query, target, snapshot._first, valueRow);
						else if (twoChar && targetShort) {
							let start = snapshot._offsets[valueRow];
							let end = snapshot._offsets[valueRow + 1];
							match = algorithm2(query, target, snapshot._beginnings, start, end);
						} else if (twoChar) match = algorithm2(query, target);
						else if (targetShort) {
							let start = snapshot._offsets[valueRow];
							let end = snapshot._offsets[valueRow + 1];
							match = algorithm(query, target, false, false, false, true, snapshot._beginnings, start, end);
						} else match = algorithm(query, target, false, hasSpace);
					} else match = twoChar ? algorithm2(query, target) : algorithm(query, target, false, hasSpace);
					if (match === null) {
						keyResults[k] = noTarget;
						continue;
					}
					keyResults[k] = deferMaterialization ? match : materialize(match);
					if (hasSpace) {
						mergePartScores(spaceCount);
						for (let s = 0; s < spaceCount; s++) {
							let partScore = partials[s];
							if (partScore <= winnerScores[s]) continue;
							winnerScores[s] = partScore;
							winnerKeys[s] = k;
							let source = partIndexes[s];
							let winner = winnerIndexes[s] ||= [];
							winner.length = source.length;
							for (let j = 0; j < source.length; j++) winner[j] = source[j];
						}
					}
				}
				if (hasSpace) {
					for (let s = 0; s < spaceCount; s++) if (winnerKeys[s] !== -1) appendIndexes(keyResults[winnerKeys[s]]._indexes, winnerIndexes[s]);
				}
				let resultScore;
				if (hasSpace) {
					resultScore = 0;
					for (let s = 0; s < spaceCount; s++) {
						let partScore = spaceScores[s];
						if (partScore === -INF) continue outer;
						resultScore += partScore;
					}
				} else {
					resultScore = mergeScores(keyResults, keysLength);
					if (resultScore === -INF) continue;
				}
				if (indexed) matchedRows[matchedCount++] = i;
				let result = deferMaterialization ? null : captureKeysResult(keyResults, keysLength, objects[i], resultScore, hasSpace);
				if (scoreFn) {
					resultScore = scoreFn(result);
					if (!resultScore) continue;
					result._score = resultScore = denormalizeScore(resultScore);
				}
				if (resultScore < threshold) continue;
				let room = resultCount < limit;
				if (room) resultCount++;
				else {
					limited++;
					if (resultScore <= heap.peek()._score) continue;
				}
				if (result === null) result = captureKeysResult(keyResults, keysLength, objects[i], resultScore, hasSpace);
				room ? heap.add(result) : heap.replaceTop(result);
			}
			if (indexed) snapshot._matchedRowsLen = matchedCount;
			return finishResults(resultCount, limited, deferMaterialization && materializeKeys);
		}
		function allSnapshot(snapshot, options) {
			let results = [];
			let targets = snapshot._targets;
			let objects = snapshot._objects;
			let keysLength = snapshot._keysLength;
			let total = keysLength === void 0 ? targets.length : objects.length;
			results.total = total;
			let limit = getLimit(options);
			for (let i = 0, length = Math.min(total, limit); i < length; i++) {
				if (keysLength === void 0) {
					results.push(newResult(targets[i].target, -INF, objects?.[i]));
					continue;
				}
				let row = i * keysLength;
				for (let k = 0; k < keysLength; k++) {
					let target = targets[row + k];
					keyResults[k] = target === noTarget ? noTarget : newResult(target.target, -INF);
				}
				results.push(captureKeysResult(keyResults, keysLength, objects[i], -INF));
			}
			return results;
		}
		function all(targets, options) {
			let results = [];
			results.total = targets.length;
			let limit = getLimit(options);
			let key = options?.key;
			let keys = !key && options?.keys;
			if (keys) {
				let getters = keys.map(makeGetter);
				for (let obj of targets) {
					for (let k = keys.length - 1; k >= 0; k--) {
						let target = getters[k] === null ? obj[keys[k]] : getters[k](obj);
						if (!target) keyResults[k] = noTarget;
						else {
							if (!isPrepared(target)) target = getPrepared(target);
							target._score = -INF;
							target._indexes.len = 0;
							keyResults[k] = target;
						}
					}
					results.push(captureKeysResult(keyResults, keys.length, obj, -INF));
					if (results.length >= limit) break;
				}
				return results;
			}
			let getter = key && makeGetter(key);
			for (let obj of targets) {
				let target = key ? getter === null ? obj[key] : getter(obj) : obj;
				if (target == null) continue;
				if (!isPrepared(target)) target = getPrepared(target);
				if (key) target = newResult(target.target, -INF, obj);
				else {
					target._score = -INF;
					target._indexes.len = 0;
				}
				results.push(target);
				if (results.length >= limit) break;
			}
			return results;
		}
		function finishResults(length, limited, transform) {
			if (!length) return noResults;
			let results = new Array(length);
			for (let i = length - 1; i >= 0; i--) {
				let result = heap.poll();
				if (transform) result = transform(result);
				if (result instanceof KeysResult && !result._partWinners) markBestKeyScore(result);
				results[i] = result;
			}
			results.total = length + limited;
			return results;
		}
		function materializeKeys(result) {
			for (let k = 0; k < result.length; k++) if (result[k] !== noTarget) result[k] = materialize(result[k]);
			return result;
		}
		function algorithm1(search, target, firstTable, row) {
			let matchI = target._targetLower.indexOf(search._lower);
			if (matchI === -1) return null;
			let beginning = firstTable[row * 26 + search.lowerCodes[0] - 97];
			let strict = beginning !== 0;
			if (strict) matchI = beginning - 1;
			let score = matchI === 0 ? 0 : -matchI * matchI * .2;
			if (!strict) score *= 1e3;
			else if (target._beginningsLen > 24) score *= (target._beginningsLen - 24) * 10;
			target._score = score - target._targetLowerCodes.length + 1;
			target._indexes[0] = matchI;
			target._indexes.len = 1;
			return target;
		}
		function algorithm2(search, target, beginnings = null, start = 0, end = 0, cutoff = -INF) {
			let targetCodes = target._targetLowerCodes;
			let targetLen = targetCodes.length;
			let firstCode = search.lowerCodes[0];
			let secondCode = search.lowerCodes[1];
			let first = 0;
			while (targetCodes[first] !== firstCode) if (++first >= targetLen) return null;
			let second = first + 1;
			while (targetCodes[second] !== secondCode) if (++second >= targetLen) return null;
			if (cutoff !== -INF && scoreCeiling(2, targetLen) <= cutoff) return prunedMatch;
			if (beginnings === null) {
				beginnings = target._beginnings;
				if (beginnings === null) target._beginnings = beginnings = makeBeginnings(target);
				end = beginnings.length;
			}
			let substringI = target._targetLower.indexOf(search._lower, first);
			let substring = substringI !== -1;
			let low = lowerBound(beginnings, start, end, substringI);
			let substringStart = substring && low < end && beginnings[low] === substringI;
			let strict = substringStart && substringI === first;
			if (!strict) {
				let firstBeginning = start;
				while (firstBeginning < end && beginnings[firstBeginning] < first) firstBeginning++;
				for (let backtracks = 0; firstBeginning < end;) {
					let strictFirst = beginnings[firstBeginning];
					if (targetCodes[strictFirst] !== firstCode) {
						firstBeginning++;
						continue;
					}
					let consecutive = strictFirst + 1;
					if (targetCodes[consecutive] === secondCode) {
						first = strictFirst;
						second = consecutive;
						strict = true;
						break;
					}
					let secondBeginning = firstBeginning + 1;
					while (secondBeginning < end && beginnings[secondBeginning] <= consecutive) secondBeginning++;
					while (secondBeginning < end && targetCodes[beginnings[secondBeginning]] !== secondCode) secondBeginning++;
					if (secondBeginning < end) {
						first = strictFirst;
						second = beginnings[secondBeginning];
						strict = true;
						break;
					}
					if (++backtracks > 200) break;
					firstBeginning++;
				}
			}
			if (substring && !substringStart) {
				while (low < end && beginnings[low] <= substringI) low++;
				for (; low < end; low++) {
					let index = beginnings[low];
					if (targetCodes[index] === firstCode && targetCodes[index + 1] === secondCode) {
						substringI = index;
						substringStart = true;
						break;
					}
				}
			}
			if (substring && (!strict || substringStart)) {
				first = substringI;
				second = substringI + 1;
			}
			let resultScore = second - first === 1 ? 0 : first - second * 2 - 11;
			if (first) resultScore -= first * first * .2;
			if (!strict) resultScore *= 1e3;
			else if (end - start > 24) resultScore *= (end - start - 24) * 10;
			let lengthPenalty = (targetLen - 2) / 2;
			resultScore -= lengthPenalty;
			if (substring) resultScore /= 5;
			if (substringStart) resultScore /= 5;
			resultScore -= lengthPenalty;
			target._score = substring && second === first + 1 && (second + 1 === targetLen || isBeginning(beginnings, start, end, second + 1)) ? resultScore + Math.min(4, -resultScore / 2) : resultScore;
			target._indexes[0] = first;
			target._indexes[1] = second;
			target._indexes.len = 2;
			return target;
		}
		function algorithm(search, target, spaces = false, partial = false, changed = false, singleMatch = true, beginnings = null, start = 0, end = 0, cutoff = -INF) {
			if (!spaces && search.hasSpace) return algorithmSpaces(search, target, partial);
			let searchCodes = search.lowerCodes;
			let targetCodes = target._targetLowerCodes;
			let searchLen = searchCodes.length;
			let targetLen = targetCodes.length;
			let searchCode = searchCodes[0];
			let searchI = 0;
			let targetI = 0;
			for (;;) {
				if (searchCode === targetCodes[targetI]) {
					simpleMatch[searchI] = targetI;
					if (++searchI === searchLen) break;
					searchCode = searchCodes[searchI];
				}
				if (++targetI >= targetLen) return null;
			}
			if (cutoff !== -INF && searchLen > 1 && scoreCeiling(searchLen, targetLen) <= cutoff) return prunedMatch;
			if (searchLen === 1 && !changed && singleMatch) {
				let matchI;
				let strict;
				if (target._singleMatchCode === searchCode) {
					matchI = target._singleMatchIndex;
					strict = target._singleMatchStrict;
				} else if (target._nextBeginningIndexes !== null) {
					let next = target._nextBeginningIndexes;
					targetI = simpleMatch[0] === 0 ? 0 : next[simpleMatch[0] - 1];
					while (targetI < targetLen && searchCode !== targetCodes[targetI]) targetI = next[targetI];
					strict = targetI < targetLen;
					matchI = strict ? targetI : simpleMatch[0];
				} else {
					prepareSingleMatch(target, searchCode, simpleMatch[0]);
					matchI = target._singleMatchIndex;
					strict = target._singleMatchStrict;
				}
				let resultScore = matchI === 0 ? 0 : -matchI * matchI * .2;
				if (!strict) resultScore *= 1e3;
				else if (target._beginningsLen > 24) resultScore *= (target._beginningsLen - 24) * 10;
				target._score = resultScore - (targetLen - 1);
				target._indexes[0] = matchI;
				target._indexes.len = 1;
				return target;
			}
			searchI = 0;
			let strict = false;
			let strictLen = 0;
			let next = target._nextBeginningIndexes;
			if (beginnings === null && next === null) next = target._nextBeginningIndexes = makeNextBeginnings(target);
			let beginningLen = beginnings === null ? changed ? 0 : target._beginningsLen : end - start;
			if (!beginningLen) {
				beginningLen = 1;
				for (let i = next[0]; i < targetLen; i = next[i]) beginningLen++;
				if (!changed) target._beginningsLen = beginningLen;
			}
			let substringI = searchLen <= 1 ? -1 : target._targetLower.indexOf(search._lower, simpleMatch[0]);
			let isSubstring = substringI !== -1;
			let substringStart = isSubstring && (substringI === 0 || (beginnings ? isBeginning(beginnings, start, end, substringI) : next[substringI - 1] === substringI));
			if (substringStart && substringI === simpleMatch[0]) strict = true;
			else {
				targetI = simpleMatch[0] === 0 ? 0 : beginnings ? nextBeginning(beginnings, start, end, simpleMatch[0] - 1, targetLen) : next[simpleMatch[0] - 1];
				let backtracks = 0;
				if (targetI !== targetLen) for (;;) if (targetI >= targetLen) {
					if (searchI <= 0 || ++backtracks > 200) break;
					searchI--;
					let previous = strictMatch[--strictLen];
					targetI = beginnings ? nextBeginning(beginnings, start, end, previous, targetLen) : next[previous];
				} else if (searchCodes[searchI] === targetCodes[targetI]) {
					strictMatch[strictLen++] = targetI;
					if (++searchI === searchLen) {
						strict = true;
						break;
					}
					targetI++;
				} else targetI = beginnings ? nextBeginning(beginnings, start, end, targetI, targetLen) : next[targetI];
			}
			if (isSubstring && !substringStart) {
				if (beginnings) for (let b = start; b < end; b++) {
					let i = beginnings[b];
					if (i <= substringI) continue;
					let s = 0;
					for (; s < searchLen && searchCodes[s] === targetCodes[i + s]; s++);
					if (s === searchLen) {
						substringI = i;
						substringStart = true;
						break;
					}
				}
				else for (let i = 0; i < next.length; i = next[i]) {
					if (i <= substringI) continue;
					let s = 0;
					for (; s < searchLen && searchCodes[s] === targetCodes[i + s]; s++);
					if (s === searchLen) {
						substringI = i;
						substringStart = true;
						break;
					}
				}
			}
			let matches;
			if (!strict) {
				if (isSubstring) for (let i = 0; i < searchLen; i++) simpleMatch[i] = substringI + i;
				matches = simpleMatch;
			} else if (substringStart) {
				for (let i = 0; i < searchLen; i++) simpleMatch[i] = substringI + i;
				matches = simpleMatch;
			} else matches = strictMatch;
			let matchEnd = matches[searchLen - 1] + 1;
			let substringEnd = isSubstring && matchEnd - matches[0] === searchLen && (matchEnd === targetLen || (beginnings ? isBeginning(beginnings, start, end, matchEnd) : next[matchEnd - 1] === matchEnd));
			target._score = calculateScore(matches, searchLen, targetLen, strict, beginningLen, isSubstring, substringStart, substringEnd);
			for (let i = 0; i < searchLen; i++) target._indexes[i] = matches[i];
			target._indexes.len = searchLen;
			return target;
		}
		function mergePartScores(length) {
			for (let i = 0; i < length; i++) {
				let partial = partials[i];
				let best = spaceScores[i];
				if (partial > -1e3 && best > -INF) best = Math.max(best, (best + partial) / 4);
				spaceScores[i] = Math.max(best, partial);
			}
		}
		function appendIndexes(indexes, additions) {
			let length = indexes.len;
			outer: for (let i = 0; i < additions.length; i++) {
				let index = additions[i];
				for (let j = 0; j < length; j++) if (indexes[j] === index) continue outer;
				indexes[length++] = index;
			}
			indexes.len = length;
		}
		function mergeScores(results, length) {
			let total = -INF;
			for (let i = 0; i < length; i++) {
				let score = results[i]._score;
				if (score > -1e3 && total > -INF) total = Math.max(total, (total + score) / 4);
				if (score > total) total = score;
			}
			return total;
		}
		function calculateScore(matches, searchLen, targetLen, strict, beginningLen, substring, substringStart, substringEnd) {
			let score = 0;
			let groups = 0;
			for (let i = 1; i < searchLen; i++) if (matches[i] - matches[i - 1] !== 1) {
				score -= matches[i];
				groups++;
			}
			let unmatchedDistance = matches[searchLen - 1] - matches[0] - (searchLen - 1);
			score -= (12 + unmatchedDistance) * groups;
			if (matches[0] !== 0) score -= matches[0] * matches[0] * .2;
			if (!strict) score *= 1e3;
			else if (beginningLen > 24) score *= (beginningLen - 24) * 10;
			let lengthPenalty = (targetLen - searchLen) / 2;
			score -= lengthPenalty;
			let substringBonus = 1 + searchLen * searchLen;
			if (substring) score /= substringBonus;
			if (substringStart) score /= substringBonus;
			score -= lengthPenalty;
			return substringEnd ? score + Math.min(4, -score / 2) : score;
		}
		function algorithmSpaces(search, target, partial) {
			let seenLen = 0;
			let generation = ++seenGeneration;
			let score = 0;
			let result = null;
			let previousFirst = 0;
			let searches = search.parts;
			let changesLen = 0;
			let matched = false;
			for (let i = 0; i < searches.length; i++) {
				partials[i] = -INF;
				if (partial) (partIndexes[i] ||= []).length = 0;
				result = algorithm(searches[i], target, false, false, changesLen !== 0, false);
				if (result === null) {
					if (partial) continue;
					resetBeginnings(target, changesLen);
					return null;
				}
				matched = true;
				if (i < searches.length - 1) {
					let indexes = result._indexes;
					let consecutive = true;
					for (let j = 0; j < indexes.len - 1; j++) if (indexes[j + 1] - indexes[j] !== 1) {
						consecutive = false;
						break;
					}
					if (consecutive) {
						let beginning = indexes[indexes.len - 1] + 1;
						let previous = target._nextBeginningIndexes[beginning - 1];
						for (let j = beginning - 1; j >= 0 && target._nextBeginningIndexes[j] === previous; j--) {
							target._nextBeginningIndexes[j] = beginning;
							changes[changesLen * 2] = j;
							changes[changesLen * 2 + 1] = previous;
							changesLen++;
						}
					}
				}
				if (partial) {
					let indexes = partIndexes[i];
					indexes.length = result._indexes.len;
					for (let j = 0; j < indexes.length; j++) indexes[j] = result._indexes[j];
				}
				let partScore = result._score / searches.length;
				score += partScore;
				partials[i] = partScore;
				if (result._indexes[0] < previousFirst) score -= (previousFirst - result._indexes[0]) * 2;
				previousFirst = result._indexes[0];
				if (!partial) for (let j = 0; j < result._indexes.len; j++) {
					let index = result._indexes[j];
					if (seenAt[index] === generation) continue;
					seenAt[index] = generation;
					seen[seenLen++] = index;
				}
			}
			if (partial && !matched) return null;
			resetBeginnings(target, changesLen);
			if (target._bitflags & SPACE_BIT) {
				let spacedResult = algorithm(search, target, true);
				if (spacedResult !== null && spacedResult._score > score) {
					if (partial) {
						let searchFrom = 0;
						for (let i = 0; i < searches.length; i++) {
							partials[i] = spacedResult._score / searches.length;
							let part = searches[i]._lower;
							let searchI = search._lower.indexOf(part, searchFrom);
							let indexes = partIndexes[i];
							indexes.length = part.length;
							for (let j = 0; j < part.length; j++) indexes[j] = spacedResult._indexes[searchI + j];
							searchFrom = searchI + part.length;
						}
						if (spacedResult._score < GOOD_PART_SCORE) spacedResult._indexes.len = 0;
					}
					return spacedResult;
				}
			}
			if (partial) {
				result = target;
				let targetLower = target._targetLower;
				for (let i = 1; i < searches.length; i++) {
					let previous = partIndexes[i - 1];
					if (!previous.length || !partIndexes[i].length) continue;
					let previousEnd = previous[previous.length - 1] + 1;
					let at = previousEnd;
					let code;
					while ((code = targetLower.charCodeAt(at)) === 32 || code >= 9 && code <= 13) at++;
					let part = searches[i]._lower;
					if (!targetLower.startsWith(part, at)) continue;
					for (let j = previousEnd; j < at; j++) previous.push(j);
					let indexes = partIndexes[i];
					indexes.length = part.length;
					for (let j = 0; j < part.length; j++) indexes[j] = at + j;
				}
				result._indexes.len = 0;
				for (let i = 0; i < searches.length; i++) if (partials[i] * searches.length >= GOOD_PART_SCORE) appendIndexes(result._indexes, partIndexes[i]);
			} else {
				for (let i = 0; i < seenLen; i++) result._indexes[i] = seen[i];
				result._indexes.len = seenLen;
			}
			result._score = score;
			return result;
		}
		function resetBeginnings(target, changesLen) {
			for (let i = changesLen - 1; i >= 0; i--) target._nextBeginningIndexes[changes[i * 2]] = changes[i * 2 + 1];
		}
		var SnapshotTargets = class {
			constructor(targets, options) {
				this._mode = options?.keys ? 2 : options?.key ? 1 : 0;
				this._keys = this._mode === 2 ? options.keys.slice() : [options?.key];
				this._input = targets.slice();
				this._index = 0;
				this._done = false;
				this._error = null;
				this._scheduled = null;
				if (targets.length === 0) this._finish();
				else this._schedule();
			}
			_schedule() {
				if (this._scheduled !== null) return;
				this._scheduled = scheduleTask((deadline) => {
					this._scheduled = null;
					this._run(deadline);
				});
			}
			_cancel() {
				if (this._scheduled !== null) this._scheduled();
				this._scheduled = null;
			}
			_initialize() {
				if (this._targets) return;
				let keysLength = this._mode === 2 ? this._keys.length : 1;
				let valueCount = this._input.length * keysLength;
				let rowCount = this._input.length;
				this._targets = new Array(valueCount);
				this._first = new Uint16Array(valueCount * 26);
				this._offsets = new Uint32Array(valueCount + 1);
				this._buildingBeginnings = [];
				this._rowCount = rowCount;
				this._rowWords = rowCount + 31 >> 5;
				this._rowBits = new Uint32Array(this._rowWords * 32);
				this._rows = new Uint32Array(rowCount);
				this._lastRowsLen = 0;
				this._matchedRowsLen = 0;
				this._lastQuery = null;
				this._candidateRows = null;
				this._candidateLength = rowCount;
				this._history = [];
				if (this._mode) {
					this._objects = this._input;
					this._getters = this._keys.map(makeGetter);
				}
				if (this._mode === 2) {
					this._keysLength = keysLength;
					this._bitflags = new Int32Array(rowCount);
				}
			}
			_run(deadline) {
				if (this._done || this._error) return;
				let end = Date.now() + 4;
				let hasTime = () => deadline && !deadline.didTimeout ? deadline.timeRemaining() > 1 : Date.now() < end;
				try {
					this._initialize();
					do
						this._prepareOne();
					while (this._index < this._input.length && hasTime());
					if (this._index === this._input.length) this._complete();
					else this._schedule();
				} catch (error) {
					this._error = error;
					this._done = true;
				}
			}
			_indexRow(row, bitflags) {
				let flags = bitflags >>> 0;
				let word = row >> 5;
				let mask = 1 << (row & 31);
				let words = this._rowWords;
				let bits = this._rowBits;
				while (flags) {
					let lowest = flags & -flags;
					let bit = 31 - Math.clz32(lowest);
					bits[bit * words + word] |= mask;
					flags = (flags & flags - 1) >>> 0;
				}
			}
			_prepareOne() {
				let i = this._index++;
				let mode = this._mode;
				let obj = this._input[i];
				let keysLength = mode === 2 ? this._keysLength : 1;
				let bitflags = 0;
				for (let k = 0; k < keysLength; k++) {
					let value = mode === 0 ? obj : this._getters[k] === null ? obj[this._keys[k]] : this._getters[k](obj);
					let row = mode === 2 ? i * keysLength + k : i;
					let prepared = this._targets[row] = value ? prepTarget(value) : noTarget;
					if (prepared !== noTarget) indexBeginnings(prepared, this._first, row, this._buildingBeginnings);
					this._offsets[row + 1] = this._buildingBeginnings.length;
					bitflags |= prepared._bitflags;
				}
				if (mode === 2) this._bitflags[i] = bitflags;
				this._indexRow(i, bitflags);
			}
			_complete() {
				this._beginnings = Uint16Array.from(this._buildingBeginnings);
				this._buildingBeginnings = this._input = this._getters = this._keys = null;
				this._done = true;
			}
			_bitOffsets(bitflags) {
				let offsetsLen = 0;
				let words = this._rowWords;
				for (let bit = 0; bit < 32; bit++) if (bitflags & 1 << bit) candidateBitOffsets[offsetsLen++] = bit * words;
				return offsetsLen;
			}
			_matchRows(bitflags, fill = false, stop = INF) {
				let offsetsLen = this._bitOffsets(bitflags);
				if (!offsetsLen) {
					if (fill) {
						this._candidateRows = null;
						this._candidateLength = this._rowCount;
					}
					return this._rowCount;
				}
				let bits = this._rowBits;
				let words = this._rowWords;
				let rowsLen = 0;
				for (let word = 0; word < words; word++) {
					let matches = bits[candidateBitOffsets[0] + word];
					for (let i = 1; i < offsetsLen && matches; i++) matches &= bits[candidateBitOffsets[i] + word];
					if (!fill) {
						rowsLen += bitCount(matches);
						if (rowsLen >= stop) return rowsLen;
						continue;
					}
					while (matches) {
						let lowest = matches & -matches;
						this._rows[rowsLen++] = (word << 5) + 31 - Math.clz32(lowest);
						matches = (matches & matches - 1) >>> 0;
					}
				}
				if (fill) {
					this._candidateRows = this._rows;
					this._candidateLength = rowsLen;
				}
				return rowsLen;
			}
			_beginSearch(query) {
				this._matchedRowsLen = 0;
				let previousQuery = this._lastQuery;
				let previousLength = this._lastRowsLen;
				this._lastQuery = null;
				let bitflags = query.bitflags >>> 0;
				if (previousQuery !== null && query._lower.startsWith(previousQuery)) {
					if (previousLength <= this._matchRows(bitflags, false, previousLength)) {
						this._candidateRows = this._rows;
						this._candidateLength = previousLength;
						return;
					}
				}
				this._matchRows(bitflags, true);
			}
			_endSearch(query) {
				this._lastRowsLen = this._matchedRowsLen;
				this._matchedRowsLen = 0;
				this._lastQuery = query._lower || null;
				this._candidateRows = null;
				this._candidateLength = 0;
			}
			_backtrack(query, options) {
				let history = this._history;
				if (history.length < 2 || options?.scoreFn || options?.threshold !== void 0) return null;
				let limit = getLimit(options);
				if (limit === INF) return null;
				let current = history[history.length - 1];
				let value = query._lower;
				if (current.query === value && current.limit === limit && current.results) return copyResults(current.results);
				if (value.length >= current.query.length || !current.query.startsWith(value)) return null;
				let i = history.length - 2;
				while (i >= 0 && history[i].query.length > value.length) i--;
				let entry = history[i];
				if (!entry || entry.query !== value || entry.limit !== limit) return null;
				history.length = i + 1;
				if (!entry.results) return null;
				this._resetSearch();
				return copyResults(entry.results);
			}
			_remember(query, results, options) {
				let history = this._history;
				let limit = getLimit(options);
				if (options?.scoreFn || options?.threshold !== void 0 || limit === INF || results.length > 256) {
					history.length = 0;
					return;
				}
				let value = query._lower;
				let last = history[history.length - 1];
				if (last && !value.startsWith(last.query)) history.length = 0;
				else if (last?.query === value && last.limit === limit) history.pop();
				history.push({
					query: value,
					limit,
					results: value.length <= 32 ? copyResults(results) : null
				});
			}
			_resetSearch() {
				this._lastQuery = null;
				this._lastRowsLen = this._matchedRowsLen = this._candidateLength = 0;
				this._candidateRows = null;
			}
			_finish() {
				if (this._error) throw this._error;
				if (this._done) return;
				this._cancel();
				try {
					this._initialize();
					while (this._index < this._input.length) this._prepareOne();
					this._complete();
				} catch (error) {
					this._error = error;
					this._done = true;
					throw error;
				}
			}
		};
		function copyResult(result) {
			if (result === noTarget) return noTarget;
			if (result instanceof KeysResult) {
				let copy = result.map(copyResult);
				copy.obj = result.obj;
				copy._score = result._score;
				if (result._partWinners) copy._partWinners = true;
				return copy;
			}
			let copy = materialize(result, result.obj);
			if (result._bestKeyScore !== void 0) copy._bestKeyScore = result._bestKeyScore;
			let indexes = result._indexes;
			copy._indexes = indexes.slice(0, indexes.len ?? indexes.length);
			copy._indexes.len = copy._indexes.length;
			return copy;
		}
		function copyResults(results) {
			let copies = results.map(copyResult);
			copies.total = results.total;
			return copies;
		}
		function prepTarget(target) {
			if (isPrepared(target)) target = target.target;
			else if (typeof target === "number") target = "" + target;
			else if (typeof target !== "string") target = "";
			let info = lowerInfo(target);
			return newResult(target, -INF, null, info._lower, info.lowerCodes, info.bitflags);
		}
		function prepQuery(search) {
			if (typeof search === "number") search = "" + search;
			else if (typeof search !== "string") search = "";
			search = remapChars(search).trim();
			let info = lowerInfoRemapped(search);
			info.bitflags &= ~SPACE_BIT;
			info.parts = info.hasSpace ? [...new Set(info._lower.split(/\s+/))].map(prepQuery) : [];
			return info;
		}
		function getPrepared(target) {
			if (target.length > 999) return prepTarget(target);
			let prepared = targetCache.get(target);
			if (prepared === void 0) targetCache.set(target, prepared = prepTarget(target));
			return prepared;
		}
		function getQuery(search) {
			if (search.length > 999) return prepQuery(search);
			let prepared = searchCache.get(search);
			if (prepared === void 0) {
				if (searchCache.size >= 512) searchCache.clear();
				searchCache.set(search, prepared = prepQuery(search));
			}
			return prepared;
		}
		function scanBeginnings(prepared, visit) {
			let target = remapChars(prepared.target);
			let wasUpper = false;
			let wasAlnum = false;
			let count = 0;
			for (let i = 0; i < target.length; i++) {
				let code = target.charCodeAt(i);
				let upper = code >= 65 && code <= 90;
				let alnum = upper || code >= 97 && code <= 122 || code >= 48 && code <= 57;
				let beginning = upper && !wasUpper || !wasAlnum || !alnum;
				wasUpper = upper;
				wasAlnum = alnum;
				if (beginning) {
					count++;
					visit(i);
				}
			}
			prepared._beginningsLen = count;
		}
		function indexBeginnings(prepared, firstTable, row, packed) {
			if (prepared.target.length >= 65535) return;
			let target = remapChars(prepared.target);
			let lowerCodes = prepared._targetLowerCodes;
			let offset = row * 26;
			let wasUpper = false;
			let wasAlnum = false;
			let count = 0;
			for (let i = 0; i < target.length; i++) {
				let code = target.charCodeAt(i);
				let upper = code >= 65 && code <= 90;
				let alnum = upper || code >= 97 && code <= 122 || code >= 48 && code <= 57;
				let beginning = upper && !wasUpper || !wasAlnum || !alnum;
				wasUpper = upper;
				wasAlnum = alnum;
				if (!beginning) continue;
				count++;
				packed.push(i);
				code = lowerCodes[i];
				if (code >= 97 && code <= 122) {
					let slot = offset + code - 97;
					if (firstTable[slot] === 0) firstTable[slot] = i + 1;
				}
			}
			prepared._beginningsLen = count;
		}
		function prepareSingleMatch(prepared, searchCode, fallbackIndex) {
			let matchI = fallbackIndex;
			let strict = false;
			scanBeginnings(prepared, (i) => {
				if (!strict && searchCode === prepared._targetLowerCodes[i]) {
					matchI = i;
					strict = true;
				}
			});
			prepared._singleMatchCode = searchCode;
			prepared._singleMatchIndex = matchI;
			prepared._singleMatchStrict = strict;
		}
		function makeBeginnings(prepared) {
			let beginnings = [];
			scanBeginnings(prepared, (i) => beginnings.push(i));
			return beginnings;
		}
		function makeNextBeginnings(prepared) {
			let next = [];
			let fill = 0;
			scanBeginnings(prepared, (i) => {
				for (; fill < i; fill++) next[fill] = i;
			});
			for (; fill < prepared.target.length; fill++) next[fill] = prepared.target.length;
			return next;
		}
		function remapCharacter(char) {
			let remapped = remappings[char];
			if (remapped !== void 0) return remapped;
			if (char.charCodeAt(0) < 128) return char;
			remapped = char.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
			return remapped.length === 1 ? remapped : char;
		}
		function remapChars(value) {
			if (customAsciiRemappings) return value.replace(/[\s\S]/g, remapCharacter);
			return /[^\x00-\x7F]|[\\"`]/.test(value) ? value.replace(/[^\x00-\x7F]|[\\"`]/g, remapCharacter) : value;
		}
		function lowerInfo(value) {
			return lowerInfoRemapped(remapChars(value));
		}
		function lowerInfoRemapped(value) {
			let lower = value.toLowerCase();
			let lowerCodes = [];
			let bitflags = 0;
			let hasSpace = false;
			for (let i = 0; i < lower.length; i++) {
				let code = lowerCodes[i] = lower.charCodeAt(i);
				if (code === 32) {
					hasSpace = true;
					bitflags |= SPACE_BIT;
					continue;
				}
				let bit = code >= 97 && code <= 122 ? code - 97 : code >= 48 && code <= 57 ? 26 : code <= 127 ? 30 : 31;
				bitflags |= 1 << bit;
			}
			return {
				lowerCodes,
				bitflags,
				hasSpace,
				_lower: lower
			};
		}
		var Result = class {
			get ["indexes"]() {
				return this._indexes.slice(0, this._indexes.len).sort((a, b) => a - b);
			}
			set ["indexes"](value) {
				this._indexes = value;
			}
			["highlight"](open, close, threshold) {
				return highlight(this, open, close, threshold);
			}
			get ["score"]() {
				return normalizeScore(this._score);
			}
		};
		var KeysResult = class extends Array {
			get ["score"]() {
				return normalizeScore(this._score);
			}
		};
		function newResult(target, score = -INF, obj = null, lower = "", lowerCodes = null, bitflags = 0) {
			let result = new Result();
			result.target = target;
			result.obj = obj;
			result._score = score;
			result._indexes = [];
			result._targetLower = lower;
			result._targetLowerCodes = lowerCodes;
			result._nextBeginningIndexes = null;
			result._beginnings = null;
			result._beginningsLen = 0;
			result._singleMatchCode = result._singleMatchIndex = -1;
			result._singleMatchStrict = false;
			result._bitflags = bitflags;
			return result;
		}
		function materialize(prepared, obj = null) {
			let result = new Result();
			result.target = prepared.target;
			result.obj = obj;
			result._score = prepared._score;
			result._indexes = prepared._indexes;
			return result;
		}
		function markBestKeyScore(result) {
			let best = -INF;
			for (let i = 0; i < result.length; i++) if (result[i] !== noTarget && result[i]._score > best) best = result[i]._score;
			for (let i = 0; i < result.length; i++) if (result[i] !== noTarget) result[i]._bestKeyScore = best;
			return result;
		}
		function captureKeysResult(matches, keysLength, obj, score, partWinners = false) {
			let result = new KeysResult(keysLength);
			for (let k = 0; k < keysLength; k++) result[k] = matches[k];
			result.obj = obj;
			result._score = score;
			if (partWinners) result._partWinners = true;
			return result;
		}
		let normalizeScore = (value) => value === -INF ? 0 : value > 1 ? value : Math.E ** (((-value + 1) ** .04307 - 1) * -2);
		let denormalizeScore = (value) => value === 0 ? -INF : value > 1 ? value : 1 - Math.pow(Math.log(value) / -2 + 1, 1 / .04307);
		let GOOD_PART_SCORE = denormalizeScore(.5);
		let isPrepared = (value) => typeof value === "object" && typeof value?._bitflags === "number";
		function makeGetter(key) {
			if (typeof key === "function") return key;
			let path = Array.isArray(key) ? key : typeof key === "string" && key.includes(".") ? key.split(".") : null;
			if (path === null) return null;
			return (obj) => {
				if (path !== key) {
					let direct = obj[key];
					if (direct !== void 0) return direct;
				}
				for (let i = 0; obj && i < path.length; i++) obj = obj[path[i]];
				return obj;
			};
		}
		function scoreCeiling(searchLen, targetLen) {
			let lengthPenalty = (targetLen - searchLen) / 2;
			let bonus = 1 + searchLen * searchLen;
			let score = -lengthPenalty - lengthPenalty / (bonus * bonus);
			return score + Math.min(4, -score / 2);
		}
		function bitCount(value) {
			value -= value >>> 1 & 1431655765;
			value = (value & 858993459) + (value >>> 2 & 858993459);
			return (value + (value >>> 4) & 252645135) * 16843009 >>> 24;
		}
		function lowerBound(values, start, end, value) {
			while (start < end) {
				let middle = start + end >> 1;
				if (values[middle] < value) start = middle + 1;
				else end = middle;
			}
			return start;
		}
		function nextBeginning(indexes, start, end, index, targetLen) {
			let next = lowerBound(indexes, start, end, index + 1);
			return next < end ? indexes[next] : targetLen;
		}
		function isBeginning(indexes, start, end, index) {
			let found = lowerBound(indexes, start, end, index);
			return found < end && indexes[found] === index;
		}
		function getLimit(options) {
			return (options?.limit ?? 10) || INF;
		}
		function scheduleTask(run) {
			let id;
			if (typeof requestIdleCallback === "function") {
				id = requestIdleCallback(run, { timeout: 100 });
				return () => typeof cancelIdleCallback === "function" && cancelIdleCallback(id);
			}
			if (typeof setImmediate === "function") {
				id = setImmediate(run);
				return () => typeof clearImmediate === "function" && clearImmediate(id);
			}
			id = setTimeout(run);
			return () => clearTimeout(id);
		}
		function createHeap() {
			let items = [];
			let length = 0;
			function down() {
				let index = 0;
				let item = items[0];
				for (let child = 1; child < length; child = 1 + index * 2) {
					let right = child + 1;
					index = right < length && items[right]._score < items[child]._score ? right : child;
					items[index - 1 >> 1] = items[index];
				}
				for (let parent = index - 1 >> 1; index > 0 && item._score < items[parent]._score; parent = (index = parent) - 1 >> 1) items[index] = items[parent];
				items[index] = item;
			}
			return {
				add(item) {
					let index = length++;
					for (let parent = index - 1 >> 1; index > 0 && item._score < items[parent]._score; parent = (index = parent) - 1 >> 1) items[index] = items[parent];
					items[index] = item;
				},
				poll() {
					if (!length) return;
					let root = items[0];
					let last = items[--length];
					items[length] = void 0;
					if (length) {
						items[0] = last;
						down();
					}
					return root;
				},
				peek() {
					return length ? items[0] : void 0;
				},
				replaceTop(item) {
					items[0] = item;
					down();
				},
				clear() {
					items.length = length = 0;
				}
			};
		}
		let INF = Infinity;
		let SPACE_BIT = 1 << 27;
		let noResults = [];
		noResults.total = 0;
		let targetCache = /* @__PURE__ */ new Map();
		let searchCache = /* @__PURE__ */ new Map();
		let simpleMatch = [];
		let strictMatch = [];
		let seen = [];
		let seenAt = [];
		let changes = [];
		let partials = [];
		let spaceScores = [];
		let partIndexes = [];
		let winnerIndexes = [];
		let winnerScores = [];
		let winnerKeys = [];
		let keyTargets = [];
		let keyResults = [];
		let candidateBitOffsets = [];
		let seenGeneration = 0;
		let remappings = {};
		let remapFrom = "\\\"`‘’‚‛“”„‟«»‹›‐–—−⁄∕…øØłŁđĐðÐıħĦŧŦ";
		let remapTo = "/''''''''''''''----//.oOlLdDdDihHtT";
		for (let i = 0; i < 35; i++) remappings[remapFrom[i]] = remapTo[i];
		let customAsciiRemappings = false;
		let heap = createHeap();
		let noTarget = prepTarget("");
		let prunedMatch = {};
		var fuzzysort_default = {
			single,
			go,
			highlight,
			score,
			remap,
			prepare,
			snapshot,
			cleanup
		};
		// node_modules/.pnpm/@deepseek-ai+dsh-util-text-search@0.3.0-rc.2_@deepseek-ai+cordis@4.2.0/node_modules/@deepseek-ai/dsh-util-text-search/lib/index.js
		/**
		* Multilingual fuzzy search over an in-memory list.
		*
		* A {@link TextSearchIndex} prepares every key of a list once, then answers
		* any number of queries over that list. `fuzzy` keys (names, titles, labels,
		* readable ids) match as substrings or as fuzzysort subsequences that start at
		* a word start, so `cpt` finds `compact` while `fab` does not match inside
		* `Refactor build`. `substring` keys (descriptions, prompts, paths, opaque
		* ids) match only as a contiguous substring of each query term: a subsequence
		* scattered across a long sentence is noise. Every key may carry several
		* values, such as every language of a localized title. Both key kinds ignore
		* case, width (NFKC), U+0300–U+036F diacritics, and the stroke of letters such
		* as `ł` and `ø`. Matching requires every whitespace-separated query term to
		* match some key of the item.
		*
		* Each term scores by its best tier: a fuzzy-key prefix, then a fuzzy-key
		* substring, then a fuzzy subsequence ordered by fuzzysort score, then a
		* substring-key hit. Equal scores keep the build order, so a term that
		* prefixes every name leaves the list in product order.
		*
		* @module @deepseek-ai/dsh-util-text-search
		*/
		/** Tier bases; a fuzzy subsequence hit adds its fuzzysort score in [0, 1) to its base. */
		const FUZZY_PREFIX = 4;
		const FUZZY_SUBSTRING = 3;
		const FUZZY_SUBSEQUENCE = 2;
		const SUBSTRING = 1;
		const WORD_CHAR = /[\p{L}\p{N}]/u;
		const UPPER = /\p{Lu}/u;
		const LOWER = /\p{Ll}/u;
		/** Scripts written without spaces between words; each of their characters starts a word. */
		const UNSPACED = /[\p{scx=Han}\p{scx=Hira}\p{scx=Kana}\p{scx=Hang}]/u;
		/** The code point starting at UTF-16 offset `index`, which callers keep inside `text`. */
		function codePointAt(text, index) {
			return String.fromCodePoint(text.codePointAt(index));
		}
		/** The code point ending just before UTF-16 offset `index`. */
		function codePointBefore(text, index) {
			const low = text.charCodeAt(index - 1);
			return codePointAt(text, low >= 56320 && low <= 57343 && index >= 2 ? index - 2 : index - 1);
		}
		/**
		* Whether the code point at UTF-16 offset `index` of `text` starts a word: after a separator,
		* at a camel-case hump, or in an unspaced script.
		*/
		function wordStart(text, index) {
			if (index === 0) return true;
			const char = codePointAt(text, index);
			const previous = codePointBefore(text, index);
			return !WORD_CHAR.test(previous) || UNSPACED.test(char) || UPPER.test(char) && LOWER.test(previous);
		}
		const PRINTABLE_ASCII = /^[\x20-\x7e]*$/;
		/** Combining diacritical marks; other scripts' combining marks, such as kana voicing or Indic vowel signs, change the letter and stay. */
		const DIACRITIC = /[\u0300-\u036f]/gu;
		/** Letters with a built-in stroke that decomposition leaves intact, mapped to their base letter. */
		const STROKED = {
			"ø": "o",
			"Ø": "O",
			"ł": "l",
			"Ł": "L",
			"đ": "d",
			"Đ": "D",
			"ð": "d",
			"Ð": "D",
			"ı": "i",
			"ħ": "h",
			"Ħ": "H",
			"ŧ": "t",
			"Ŧ": "T"
		};
		const STROKED_CHAR = /[øØłŁđĐðÐıħĦŧŦ]/gu;
		/** Width- and diacritic-insensitive form that keeps case, so camel-case humps survive for word starts. */
		function strip(value) {
			if (PRINTABLE_ASCII.test(value)) return value;
			return value.normalize("NFKD").replace(DIACRITIC, "").normalize("NFKC").replace(STROKED_CHAR, (char) => STROKED[char]);
		}
		/** Case-, width-, and diacritic-insensitive form used for substring tests. */
		function fold(value) {
			return strip(value).toLowerCase();
		}
		/**
		* Prepare one item's keys, reusing an earlier index's preparation of the same string.
		* @param keys - the item's search text.
		* @param reuse - preparations of the index being updated, if any.
		* @param into - preparations of the index being built; receives every string this item uses.
		*/
		function prepareKeys(keys, reuse, into) {
			return {
				fuzzy: (keys.fuzzy ?? []).flatMap((value) => {
					if (value === void 0 || value === "") return [];
					let name = into.fuzzy.get(value) ?? reuse?.fuzzy.get(value);
					if (name === void 0) {
						const stripped = strip(value);
						name = {
							stripped,
							folded: stripped.toLowerCase(),
							starts: void 0,
							tails: /* @__PURE__ */ new Map()
						};
					}
					into.fuzzy.set(value, name);
					return [name];
				}),
				substring: (keys.substring ?? []).flatMap((value) => {
					if (value === void 0 || value === "") return [];
					const folded = into.substring.get(value) ?? reuse?.substring.get(value) ?? fold(value);
					into.substring.set(value, folded);
					return [folded];
				})
			};
		}
		/** Prepare every item's keys. */
		function build(items, keys, reuse) {
			const preparations = {
				fuzzy: /* @__PURE__ */ new Map(),
				substring: /* @__PURE__ */ new Map()
			};
			return {
				keys: items.map((item) => prepareKeys(keys(item), reuse, preparations)),
				preparations
			};
		}
		/** Whether every character of `term` occurs in `text` in order; a cheap filter before fuzzysort. */
		function inOrder(term, text) {
			let at = 0;
			for (const char of term) {
				at = text.indexOf(char, at);
				if (at === -1) return false;
				at += char.length;
			}
			return true;
		}
		/**
		* The best fuzzysort score of a term over the subsequences of `name` that start at a word start.
		* fuzzysort reports one alignment per target, so each word start whose character equals the term's
		* first character is tried as its own target.
		*/
		function fuzzyNameScore(term, name) {
			if (!inOrder(term.folded, name.folded)) return void 0;
			if (name.starts === void 0) {
				const starts = [];
				let index = 0;
				for (const char of name.stripped) {
					if (wordStart(name.stripped, index)) starts.push(index);
					index += char.length;
				}
				name.starts = starts;
			}
			const first = codePointAt(term.stripped, 0).toLowerCase();
			let best;
			for (const start of name.starts) {
				if (codePointAt(name.stripped, start).toLowerCase() !== first) continue;
				let tail = name.tails.get(start);
				if (tail === void 0) {
					tail = fuzzysort_default.prepare(name.stripped.slice(start));
					name.tails.set(start, tail);
				}
				const result = fuzzysort_default.single(term.stripped, tail);
				if (result !== null && wordStart(name.stripped, start + result.indexes[0])) best = best === void 0 ? result.score : Math.max(best, result.score);
			}
			return best;
		}
		/** The best score of one term over one item's keys, or undefined when no key matches. */
		function termScore(term, keys) {
			let best;
			const take = (score) => {
				best = best === void 0 ? score : Math.max(best, score);
			};
			for (const name of keys.fuzzy) {
				const at = name.folded.indexOf(term.folded);
				if (at === 0) take(FUZZY_PREFIX);
				else if (at > 0) take(FUZZY_SUBSTRING);
				else {
					const score = fuzzyNameScore(term, name);
					if (score !== void 0) take(FUZZY_SUBSEQUENCE + Math.min(score, .99));
				}
			}
			for (const text of keys.substring) if (text.includes(term.folded)) take(SUBSTRING);
			return best;
		}
		/**
		* Search index over one list. The constructor prepares every key of every
		* item; {@link TextSearchIndex.search} then answers queries without
		* re-reading the items or their keys. An index holds its list by reference and
		* never changes: callers must not mutate the list or its items, and call
		* {@link TextSearchIndex.update} with a new list when the list or any item's
		* keys change.
		*/
		var TextSearchIndex = class TextSearchIndex {
			#items;
			#keys;
			#preparations;
			/**
			* Prepare every key of every item.
			* @param items - candidates in their display order, which ties keep.
			* @param keys - the search text of one item, called once per item here.
			*/
			constructor(items, keys) {
				const built = build(items, keys, void 0);
				this.#items = items;
				this.#keys = built.keys;
				this.#preparations = built.preparations;
			}
			/**
			* Build the index of a changed list. Items added, removed, reordered, or
			* changed are all expressed by the complete new list; a key string that this
			* index already prepared is reused instead of prepared again, and strings no
			* item uses any more are not carried over. This index stays valid.
			* @param items - the complete new list in display order.
			* @param keys - the search text of one item, called once per item here.
			* @returns a new index over `items`.
			*/
			update(items, keys) {
				const next = new TextSearchIndex([], keys);
				const built = build(items, keys, this.#preparations);
				next.#items = items;
				next.#keys = built.keys;
				next.#preparations = built.preparations;
				return next;
			}
			/**
			* Filter and rank the indexed items by a query.
			* @param query - the user's search text.
			* @returns the build list itself when the query is blank or holds only
			* combining marks; otherwise the items matching every query term, best total
			* score first and build order on ties.
			*/
			search(query) {
				const terms = query.trim().split(/\s+/u).map((term) => ({
					stripped: strip(term),
					folded: fold(term)
				})).filter((term) => term.folded !== "");
				if (terms.length === 0) return this.#items;
				const ranked = [];
				this.#keys.forEach((itemKeys, index) => {
					let score = 0;
					for (const term of terms) {
						const hit = termScore(term, itemKeys);
						if (hit === void 0) return;
						score += hit;
					}
					ranked.push({
						index,
						score
					});
				});
				ranked.sort((left, right) => right.score - left.score || left.index - right.index);
				return ranked.map((entry) => this.#items[entry.index]);
			}
		};
		// src/ModelPane.tsx
		function visibleEfforts(provider, reasoning) {
			const levels = reasoning?.efforts ?? [];
			if (!["deepseek-account", "deepseek-official"].includes(provider)) return levels;
			return levels.filter((level) => level.id !== "off" || reasoning?.defaultEffort === "off");
		}
		function rank(group) {
			return group.id === "deepseek-account" ? 0 : group.id === "deepseek-official" ? 1 : 2;
		}
		function ModelPane({ groups, current, busy, choose, t }) {
			const [query, setQuery] = (0, react.useState)("");
			const [active, setActive] = (0, react.useState)(-1);
			const viewport = (0, react.useRef)(null);
			const search = (0, react.useRef)(null);
			const id = react.default.useId();
			const searchable = groups.reduce((n, group) => n + group.models.length, 0) > 4;
			const filter = searchable ? query.trim().toLowerCase() : "";
			const indexes = (0, react.useMemo)(() => [...groups].sort((a, b) => rank(a) - rank(b)).map((group) => ({
				group,
				index: new TextSearchIndex(group.models, (model) => ({
					fuzzy: [model.name, model.id],
					substring: [model.description]
				}))
			})), [groups]);
			const matches = (0, react.useMemo)(() => indexes.map(({ group, index }) => ({
				...group,
				models: index.search(filter)
			})).filter((group) => group.models.length), [indexes, filter]);
			const rows = matches.flatMap((group) => group.models.map((model) => ({
				group,
				model
			})));
			const selected = rows.findIndex(({ group, model }) => current?.provider === group.id && current.model === model.id);
			const highlighted = active >= 0 && active < rows.length ? active : rows.length ? Math.max(0, selected) : -1;
			(0, react.useLayoutEffect)(() => {
				if (searchable && !window.matchMedia("(pointer: coarse)").matches) search.current?.focus();
				const target = viewport.current?.querySelector("[aria-checked=true]") ?? viewport.current?.querySelector("button");
				if (!searchable) target?.focus();
				target?.scrollIntoView({ block: "nearest" });
			}, [searchable]);
			(0, react.useLayoutEffect)(() => {
				if (viewport.current) return (0, _deepseek_ai_dsh_client_ui_primitives.observeStickyMenuGroups)(viewport.current);
			}, [matches]);
			function update(value) {
				setQuery(value);
				setActive(-1);
				if (viewport.current) viewport.current.scrollTop = 0;
			}
			function navigate(event) {
				if (busy || event.nativeEvent.isComposing || !rows.length) return;
				if ((event.key === "Enter" || event.key === "Tab" && !event.shiftKey) && event.target === search.current) {
					const row = rows[highlighted];
					if (row) {
						event.preventDefault();
						choose(row.group, row.model);
					}
					return;
				}
				if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
				event.preventDefault();
				const direction = event.key === "ArrowDown" ? 1 : -1;
				const next = highlighted < 0 ? direction > 0 ? 0 : rows.length - 1 : (highlighted + direction + rows.length) % rows.length;
				setActive(next);
				const button = viewport.current?.querySelectorAll("button")[next];
				if (searchable) search.current?.focus();
				else button?.focus();
				button?.scrollIntoView({ block: "nearest" });
			}
			let index = 0;
			return /* @__PURE__ */ react.default.createElement("div", {
				className: "tsl-picker",
				onKeyDown: navigate
			}, searchable && /* @__PURE__ */ react.default.createElement("div", { className: "tsl-searchRow" }, /* @__PURE__ */ react.default.createElement(_deepseek_ai_dsh_client_ui_primitives.Input, {
				ref: search,
				className: "tsl-search",
				type: "text",
				role: "searchbox",
				"aria-label": t("search.placeholder"),
				placeholder: t("search.placeholder"),
				"aria-controls": id,
				"aria-activedescendant": highlighted < 0 ? void 0 : id + "-" + highlighted,
				value: query,
				readOnly: busy,
				onChange: (e) => update(e.target.value)
			}), query && /* @__PURE__ */ react.default.createElement("button", {
				type: "button",
				className: "tsl-clear",
				"aria-label": t("search.clear"),
				onClick: () => {
					update("");
					search.current?.focus();
				}
			}, /* @__PURE__ */ react.default.createElement(_deepseek_ai_dsh_client_ui_primitives.IconCloseFillRegular, { size: 14 }))), /* @__PURE__ */ react.default.createElement("div", {
				ref: viewport,
				id,
				className: "tsl-list scrollable",
				role: "menu",
				"aria-label": t("menu.model")
			}, matches.map((group) => /* @__PURE__ */ react.default.createElement(_deepseek_ai_dsh_client_ui_primitives.MenuGroup, {
				key: group.id,
				label: group.id === "deepseek-account" ? t("provider.account") : group.name
			}, group.models.map((model) => {
				const at = index++;
				const levels = visibleEfforts(group.id, model.reasoning);
				return /* @__PURE__ */ react.default.createElement("button", {
					key: model.id,
					id: id + "-" + at,
					type: "button",
					role: "menuitemradio",
					"aria-checked": selected === at,
					tabIndex: searchable ? -1 : 0,
					className: "tsl-item",
					disabled: busy,
					"data-highlighted": highlighted === at ? "" : void 0,
					onFocus: () => setActive(at),
					onMouseMove: () => setActive(at),
					title: levels.length ? "推理等级：" + levels.map((level) => level.name ?? level.id).join(" · ") : "这个模型没有推理等级",
					onClick: () => choose(group, model)
				}, /* @__PURE__ */ react.default.createElement("span", { className: "tsl-itemText" }, model.name ?? model.id), /* @__PURE__ */ react.default.createElement("span", {
					className: "tsl-ramp",
					"aria-hidden": "true"
				}, levels.map((level) => /* @__PURE__ */ react.default.createElement("i", {
					key: level.id,
					className: "tsl-rampDot"
				}))), /* @__PURE__ */ react.default.createElement("span", {
					className: "tsl-check",
					"aria-hidden": "true"
				}, selected === at && /* @__PURE__ */ react.default.createElement(_deepseek_ai_dsh_client_ui_primitives.IconCheckOutlineRegular, { size: 14 })));
			})))), !rows.length && /* @__PURE__ */ react.default.createElement("div", {
				className: "tsl-empty",
				role: "status"
			}, t(groups.length ? "search.empty" : "empty.models")));
		}
		// src/seat.js
		const LOG = "[dsh-thinking-slider]";
		/** Selectable rail modes, in settings order. */
		const MODES = [
			"official",
			"plain",
			"particle",
			"energy"
		];
		const MODE_LABELS = {
			plain: "简洁",
			official: "官方",
			particle: "粒子",
			energy: "能量充能"
		};
		const MODE_HINTS = {
			plain: "跟随当前主题的推理滑块",
			official: "完全交还 DSH 官方模型选择器",
			particle: "轨道内漂浮粒子",
			energy: "沿轨道流动的主题高光"
		};
		const MODE_KEY = "dsh-thinking-slider:mode";
		const DEFAULT_MODE = "plain";
		const readMode = () => {
			try {
				const stored = globalThis.localStorage?.getItem(MODE_KEY);
				return MODES.includes(stored) ? stored : DEFAULT_MODE;
			} catch {
				return DEFAULT_MODE;
			}
		};
		let currentMode = readMode();
		const modeListeners = /* @__PURE__ */ new Set();
		/** Current rail mode. */
		const getMode = () => currentMode;
		/** Subscribe to mode changes (for `useSyncExternalStore`). */
		const subscribeMode = (listener) => {
			modeListeners.add(listener);
			return () => modeListeners.delete(listener);
		};
		/** Switch the rail mode and persist it. */
		const setMode = (next) => {
			if (!MODES.includes(next) || next === currentMode) return;
			currentMode = next;
			try {
				globalThis.localStorage?.setItem(MODE_KEY, next);
			} catch {}
			for (const listener of [...modeListeners]) listener();
		};
		/** React hook over the mode store. */
		const useMode = () => react.useSyncExternalStore(subscribeMode, getMode, getMode);
		const CSS = `
.tsl-root{display:flex;align-items:center;min-width:0}
.tsl-trigger{display:flex;align-items:center;gap:4px;height:28px;max-width:min(360px,45cqw);min-width:0;padding:0 6px 0 8px;border:0;border-radius:var(--dsw-radius-sm,6px);background:0 0;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;font-weight:400;line-height:20px;cursor:pointer;outline:none}
.tsl-trigger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
.tsl-trigger:focus-visible{box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary))}
.tsl-trigger:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}
.tsl-triggerModel{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.tsl-triggerDot{flex:none;color:var(--dsw-alias-label-caption);opacity:.7}
.tsl-triggerLevel{flex:none;max-width:112px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-caption)}
.tsl-triggerChevron{flex:none;color:var(--dsw-alias-label-caption);transition:transform .12s ease}
.tsl-triggerChevronOpen{transform:rotate(180deg)}

.tsl-card{position:fixed;z-index:1100;box-sizing:border-box;--tsl-knob:30px;width:min(320px,100vw - 24px);padding:12px 16px 14px;color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-elevation-prominent);--dsw-elevation-stroke-color:var(--dsw-alias-border-l1)}
.tsl-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 -4px 8px}
.tsl-team{display:grid;place-items:center;flex:none;cursor:pointer;width:30px;height:30px;border:0;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-caption)}
.tsl-team:hover{background:var(--dsw-alias-interactive-bg-hover)}
.tsl-team[aria-pressed=true]{color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,currentColor 16%,transparent)}
.tsl-team:disabled{opacity:.5;cursor:default}
.tsl-triggerModel,.tsl-triggerLevel,.tsl-triggerDot{display:var(--dsh-composer-model-text-display,block)}
.tsl-icon{display:var(--dsh-composer-model-icon-display,none)}
.tsl-track{position:relative;width:100%;height:22px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 15%,transparent);overflow:visible}
.tsl-fill{background:var(--dsw-alias-brand-primary)}
.tsl-ticks{color:var(--dsw-alias-label-primary)}
.tsl-scaleItem[data-active=true]{color:var(--dsw-alias-brand-primary)}
.tsl-rampDot{background:var(--dsw-alias-brand-primary)}
.tsl-seg{display:flex;background:var(--dsw-alias-interactive-bg-hover);border-radius:999px;padding:2px}
@media(prefers-reduced-motion:no-preference){
.tsl-fill[data-mode]:not([data-mode=plain])::before{content:"";position:absolute;inset:0;color:var(--dsw-alias-bg-layer-1);opacity:.5;background:radial-gradient(circle,currentColor 1px,transparent 1.5px) 0 0/12px 9px;animation:tsl-flow 1.5s linear infinite}
.tsl-fill[data-mode=energy]::before{background:linear-gradient(100deg,transparent,currentColor,transparent) 0 0/48px 100%;animation-duration:.85s}
@keyframes tsl-flow{to{background-position:48px 0}}
}
.tsl-modelRow{display:flex;align-items:center;justify-content:flex-start;gap:4px;min-width:0;flex:0 1 auto;width:fit-content;text-align:left;margin:0;padding:5px 4px;border:0;border-radius:8px;background:0 0;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;line-height:20px;cursor:pointer}
.tsl-modelRow:hover{background:var(--dsw-alias-interactive-bg-hover)}
.tsl-modelRow:disabled{cursor:default;color:var(--dsw-alias-label-dimmed)}
.tsl-modelName{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:230px}
.tsl-trackWrap{position:relative;height:30px;display:flex;align-items:center;outline:none;cursor:pointer;touch-action:none}
.tsl-trackWrap[data-inert=true]{cursor:default;opacity:.55}
.tsl-fill{overflow:hidden;position:absolute;left:0;top:0;bottom:0;border-radius:999px 0 0 999px;transition:width .18s ease}
.tsl-ticks{position:absolute;inset:0;pointer-events:none}
.tsl-tick{position:absolute;top:50%;width:4px;height:4px;margin:-2px 0 0 -2px;border-radius:999px;background:currentColor;opacity:.55}
.tsl-thumb{position:absolute;top:50%;width:var(--tsl-knob);height:var(--tsl-knob);margin:calc(var(--tsl-knob) / -2) 0 0 calc(var(--tsl-knob) / -2);border-radius:50%;background:var(--dsw-alias-bg-layer-1);outline:1px solid var(--dsw-alias-border-l1);pointer-events:none;transition:left .18s ease,box-shadow .2s ease;box-shadow:var(--dsw-elevation-prominent)}
/* Keep the thumb distinct from the unfilled track, even on a dark menu. */
.tsl-card :is(.tsl-track,.tsl-thumb,.tsl-fill){corner-shape:round}
body[data-ds-dark-theme] .tsl-fill{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 82%,var(--dsw-alias-bg-layer-1))}
body[data-ds-dark-theme] .tsl-thumb{background:var(--dsw-alias-label-primary);box-shadow:0 1px 4px var(--dsw-alias-bg-base)}
.tsl-trackWrap:focus-visible .tsl-thumb{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.tsl-scale{position:relative;height:16px;margin-top:6px;font-size:12px;line-height:16px;color:var(--dsw-alias-label-secondary)}
.tsl-scaleItem{position:absolute;top:0;white-space:nowrap;transform:translateX(-50%);transition:color .18s ease}
.tsl-scaleItem[data-active=true]{font-weight:500}
.tsl-empty{margin-top:10px;font-size:12px;line-height:18px;text-align:center;color:var(--dsw-alias-label-caption);display:flex;flex-direction:column;align-items:center;gap:8px}
.tsl-card[data-picker]{display:flex;flex-direction:column;width:max-content;min-width:min(240px,100vw - 24px);max-width:min(420px,100vw - 24px);max-height:min(360px,100dvh - 96px);padding:4px;overflow:hidden;--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2)}
.tsl-picker{display:flex;flex-direction:column;min-height:0}
.tsl-searchRow{position:relative;flex:none;margin:2px 0 3px}
.tsl-searchRow .tsl-search{display:flex;height:auto;padding:5px 7px;border:0 solid transparent;background:transparent}
.tsl-searchRow .tsl-search:focus-within{border-color:transparent}
.tsl-searchRow:has(.tsl-clear) .tsl-search{padding-right:34px}
.tsl-searchRow .tsl-search input{padding:0;font-size:12px;line-height:normal}
.tsl-searchRow .tsl-search input::placeholder{color:var(--dsw-alias-label-caption)}
@media(pointer:coarse){.tsl-searchRow .tsl-search input{font-size:16px}}
.tsl-clear{position:absolute;right:4px;top:50%;transform:translateY(-50%);display:grid;place-items:center;width:24px;height:24px;border:0;border-radius:50%;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.tsl-list{min-height:0;overflow-x:hidden;overflow-y:auto}
.tsl-item{display:flex;align-items:center;gap:6px;box-sizing:border-box;width:100%;min-height:34px;padding:5px 7px;border:0;border-radius:var(--dsw-radius-md);background:transparent;color:inherit;font:inherit;font-size:13px;line-height:18px;text-align:left;cursor:pointer}
.tsl-clear:hover,.tsl-item[data-highlighted],.tsl-item:focus-visible{background:var(--dsw-alias-interactive-bg-hover)}
.tsl-itemText{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tsl-ramp{display:inline-flex;flex:none;gap:3px}
.tsl-rampDot{width:5px;height:5px;border-radius:50%;corner-shape:round}
.tsl-check{display:grid;place-items:center;flex:0 0 14px}
.tsl-failure{margin:4px 0;padding:6px 8px;border-radius:8px;font-size:12px;line-height:18px;background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary)}
.tsl-fallback{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 8px;border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-interactive-bg-hover);font-size:13px;color:var(--dsw-alias-label-secondary)}
.tsl-fallbackBadge{font-size:11px;color:var(--dsw-alias-state-warn-primary)}
.tsl-fallbackRetry{border:0;padding:0;background:0 0;color:inherit;font:inherit;font-size:11px;text-decoration:underline;cursor:pointer;opacity:.85}
.tsl-fallbackRetry:hover{opacity:1}
.tsl-setting{display:flex;align-items:center;gap:12px;padding:12px 0;min-width:0}
.tsl-settingText{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto}
.tsl-settingTitle{font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary)}
.tsl-settingHint{font-size:12px;line-height:16px;color:var(--dsw-alias-label-secondary)}
.tsl-segChoice{border:0;background:0 0;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:18px;padding:3px 10px;border-radius:999px;cursor:pointer;white-space:nowrap}
.tsl-segChoice:hover:not([data-active=true]){background:var(--dsw-alias-interactive-bg-hover)}
.tsl-segChoice[data-active=true]{background:var(--dsw-alias-interactive-bg-active,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-elevation-prominent)}
.tsl-segChoice:focus-visible{box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary))}
`;
		const TAG_ID = "dsh-thinking-slider/styles.css";
		const installStyles = () => {
			if (typeof document === "undefined") return;
			const existing = document.querySelector(`style[data-plugin-css=${JSON.stringify(TAG_ID)}]`);
			if (existing) {
				if (existing.textContent !== CSS) existing.textContent = CSS;
				return;
			}
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-thinking-slider";
			tag.dataset.pluginCss = TAG_ID;
			tag.textContent = CSS;
			document.head.appendChild(tag);
		};
		installStyles();
		const clamp01 = (value) => value < 0 ? 0 : value > 1 ? 1 : value;
		const RETRY_BASE_MS = 1200;
		const RETRY_CAP_MS = 1e4;
		/** How long the host may stay silent before the seat shows that it is waiting. */
		const WAITING_HINT_MS = 2e3;
		var SeatBoundary = class extends react.Component {
			constructor(props) {
				super(props);
				this.state = {
					error: null,
					attempt: 0
				};
				this.timer = null;
				this.clearTimer = () => {
					if (this.timer !== null) {
						clearTimeout(this.timer);
						this.timer = null;
					}
				};
				this.retry = () => {
					this.clearTimer();
					this.setState((state) => ({
						error: null,
						attempt: state.attempt + 1
					}));
				};
			}
			static getDerivedStateFromError(error) {
				return { error };
			}
			componentDidCatch(error, info) {
				record("seat-render", error);
				console.error(`${LOG} seat render failed; showing the fallback and retrying`, error, info);
				this.clearTimer();
				const delay = Math.min(RETRY_CAP_MS, RETRY_BASE_MS * (this.state.attempt + 1));
				this.timer = setTimeout(this.retry, delay);
			}
			componentDidUpdate() {
				if (this.state.error === null && this.state.attempt > 0) this.setState({ attempt: 0 });
			}
			componentWillUnmount() {
				this.clearTimer();
			}
			render() {
				if (this.state.error === null) return (0, react_jsx_runtime.jsx)(Seat, {
					...this.props.face,
					key: `attempt-${this.state.attempt}`
				});
				return (0, react_jsx_runtime.jsxs)("div", {
					className: "tsl-fallback",
					title: String(this.state.error?.message ?? this.state.error),
					children: [
						(0, react_jsx_runtime.jsx)("span", { children: "模型" }),
						(0, react_jsx_runtime.jsx)("span", {
							className: "tsl-fallbackBadge",
							children: "推理等级不可用"
						}),
						(0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "tsl-fallbackRetry",
							onClick: () => this.retry(),
							children: "重试"
						})
					]
				});
			}
		};
		/**
		* The one geometry both the fill and the knob use.
		*
		* The knob is a full-height circle, so a stop's position is its CENTRE,
		* inset by half a knob at each end: the first stop sits flush against the
		* left cap and the last flush against the right cap. The fill is given this
		* same expression as its `width`, which is what keeps the coloured rail
		* ending exactly under the knob — two different formulas (a percentage
		* inset versus a pixel inset) drift apart and leave a bare notch of track
		* showing beside the knob.
		*
		* `--tsl-knob` is the single source of the size: the stylesheet sizes the
		* knob and rail from it, and this function places everything by it.
		*
		* @param index - stop index.
		* @param count - number of stops.
		* @returns a CSS length usable as `left`, `width`, or a scale-label anchor.
		*/
		function centerOf(index, count) {
			return `calc(var(--tsl-knob) / 2 + (100% - var(--tsl-knob)) * ${count <= 1 ? 1 : index / (count - 1)})`;
		}
		/** Whether two selections agree on route and effort; an absent effort is its own value. */
		function sameSelection(left, right) {
			if (left === null || left === void 0 || right === null || right === void 0) return false;
			return left.provider === right.provider && left.model === right.model && left.reasoningEffort === right.reasoningEffort;
		}
		function Seat(props) {
			const { locked, available, directory, load, select } = props;
			const state = react.useSyncExternalStore((subscribe) => directory.subscribe(subscribe), () => directory.getSnapshot());
			const [open, setOpen] = react.useState(false);
			const [pane, setPane] = react.useState("effort");
			const [preview, setPreview] = react.useState(null);
			const [notice, setNotice] = react.useState(null);
			const [placement, setPlacement] = react.useState(null);
			const rootRef = react.useRef(null);
			const trackRef = react.useRef(null);
			const cardRef = react.useRef(null);
			const [confirming, confirmDisable] = react.useState(false);
			const mode = useMode();
			/**
			* Load the model directory once per session, not once per render.
			*
			* `load` arrives from the slot entry, which rebuilds it on every render, so
			* depending on it directly made this effect fire on each pass and re-fetch
			* the directory every time the composer re-rendered — invisible in-process,
			* a visible stall on every reasoning-level change where the store is remote.
			* `directory` is the stable per-session identity, so it is the honest
			* dependency; the ref keeps the newest closure without re-triggering.
			*/
			const loadRef = react.useRef(load);
			loadRef.current = load;
			react.useEffect(() => {
				if (available === true) loadRef.current();
			}, [available, directory]);
			const groups = Array.isArray(state?.groups) ? state.groups : [];
			const failures = Array.isArray(state?.failures) ? state.failures : [];
			const stored = state?.current ?? null;
			/**
			* The selection the host just accepted, standing in for `current` until the
			* Session projection echoes it.
			*
			* `select()` resolves once the host recorded the choice, but the frame that
			* moves `current` is a separate message; when it lands a beat later the
			* effort pane would first paint the OLD model and then jump. Any movement
			* of the store's own value supersedes the stand-in.
			*/
			const [accepted, setAccepted] = react.useState(null);
			react.useEffect(() => {
				setAccepted(null);
			}, [stored]);
			const current = accepted !== null && !sameSelection(stored, accepted) ? accepted : stored;
			const currentModel = react.useMemo(() => {
				if (current === null) return void 0;
				for (const group of groups) {
					if (group?.id !== current.provider) continue;
					const hit = (Array.isArray(group.models) ? group.models : []).find((model) => model?.id === current.model);
					if (hit !== void 0) return hit;
				}
			}, [groups, current]);
			const reasoning = currentModel?.reasoning;
			const efforts = react.useMemo(() => visibleEfforts(current?.provider, reasoning), [reasoning, current?.provider]);
			const supported = efforts.length > 0;
			const activeEffort = current?.reasoningEffort ?? currentModel?.reasoning?.defaultEffort ?? null;
			/**
			* The level the user just committed, shown before the store round-trip
			* lands. Serving the level straight from `activeEffort` means the rail sits
			* on the OLD level until the host answers, which reads as a stall where the
			* store is remote (`dsh web`) even though it is imperceptible in-process.
			*/
			const [optimistic, setOptimistic] = react.useState(null);
			react.useEffect(() => {
				if (optimistic === null) return void 0;
				if (optimistic === activeEffort) {
					setOptimistic(null);
					return;
				}
				const timer = setTimeout(() => setOptimistic(null), 4e3);
				return () => clearTimeout(timer);
			}, [optimistic, activeEffort]);
			const shownEffort = preview ?? optimistic ?? activeEffort;
			react.useEffect(() => {
				setOptimistic(null);
				setPreview(null);
			}, [current?.provider, current?.model]);
			const busy = state?.pending !== null && state?.pending !== void 0;
			/**
			* In-flight feedback waits.
			*
			* A selection normally lands within a frame or two, so drawing the pending
			* state for that long is a flash, not feedback: the trigger's level became
			* "…", the picker lost its highlight and the rail dimmed, all for a round
			* trip nobody perceives. The seat keeps its pre-click look until the host has
			* been silent for WAITING_HINT_MS, and only then shows that it waits.
			* Interaction still blocks at once; the host owns that race.
			*/
			const [waiting, setWaiting] = react.useState(false);
			react.useEffect(() => {
				if (!busy) {
					setWaiting(false);
					return;
				}
				const timer = setTimeout(() => setWaiting(true), WAITING_HINT_MS);
				return () => clearTimeout(timer);
			}, [busy, state?.pending]);
			/** Unavailable for a reason waiting cannot clear: locked, unaddressable, no model, no levels. */
			const unavailable = locked === true || available !== true || current === null || !supported;
			const inert = unavailable || busy;
			const index = Math.max(0, efforts.findIndex((level) => level.id === shownEffort));
			const isOff = shownEffort === "off";
			const activeLabel = !supported ? state?.retainedEffort ?? "推理等级" : efforts[index]?.name ?? String(shownEffort);
			const modelLabel = currentModel?.name ?? (current === null ? "模型" : `${current.provider}/${current.model}`);
			const commit = react.useCallback(async (effort) => {
				if (current === null || effort === activeEffort || effort === optimistic) return;
				setOptimistic(effort);
				try {
					const result = await select({
						provider: current.provider,
						model: current.model,
						...effort === null || effort === void 0 ? {} : { reasoningEffort: effort }
					});
					if (result !== void 0 && result !== null && result.ok === false) {
						setOptimistic(null);
						setNotice(`${result.error?.code ?? "error"}: ${result.error?.message ?? "选择失败"}`);
					} else setNotice(null);
				} catch (error) {
					console.error(LOG, "selection failed", error);
					setOptimistic(null);
					setNotice(String(error?.message ?? error));
				}
			}, [
				activeEffort,
				current,
				optimistic,
				select
			]);
			const effortAt = react.useCallback((clientX) => {
				const node = trackRef.current;
				if (node === null || node === void 0 || efforts.length === 0) return void 0;
				const rect = node.getBoundingClientRect();
				if (rect.width <= 0) return void 0;
				const half = (node.querySelector?.(".tsl-thumb")?.offsetWidth ?? 30) / 2;
				const scaled = (clientX - rect.left - half) / Math.max(1, rect.width - 2 * half);
				const index = Math.round(clamp01(scaled) * (efforts.length - 1));
				return efforts[index]?.id;
			}, [efforts]);
			const endDrag = react.useCallback((event) => {
				const next = effortAt(event.clientX);
				setPreview(null);
				if (next !== void 0) commit(next);
			}, [commit, effortAt]);
			const onKeyDown = (event) => {
				if (inert) return;
				const move = (delta) => {
					const from = index < 0 ? 0 : index;
					const next = efforts[Math.min(efforts.length - 1, Math.max(0, from + delta))];
					if (next !== void 0) commit(next.id);
				};
				if (event.key === "ArrowRight" || event.key === "ArrowUp") {
					event.preventDefault();
					move(1);
				} else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
					event.preventDefault();
					move(-1);
				} else if (event.key === "Home") {
					event.preventDefault();
					if (efforts[0]) commit(efforts[0].id);
				} else if (event.key === "End") {
					event.preventDefault();
					const last = efforts[efforts.length - 1];
					if (last) commit(last.id);
				} else if (event.key === "Escape") {
					event.preventDefault();
					setOpen(false);
				}
			};
			react.useLayoutEffect(() => {
				if (!open) {
					setPlacement(null);
					return;
				}
				const place = () => {
					const trigger = rootRef.current?.getBoundingClientRect();
					const card = cardRef.current?.getBoundingClientRect();
					if (trigger === void 0 || card === void 0) return;
					const margin = 12;
					const gap = 10;
					const width = card.width || 320;
					const left = Math.min(Math.max(margin, trigger.right - width), Math.max(margin, window.innerWidth - width - margin));
					const bottom = Math.min(Math.max(margin, window.innerHeight - trigger.top + gap), Math.max(margin, window.innerHeight - card.height - margin));
					setPlacement({
						left: Math.round(left),
						bottom: Math.round(bottom)
					});
				};
				place();
				const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
				if (cardRef.current) observer?.observe(cardRef.current);
				window.addEventListener("resize", place);
				return () => {
					observer?.disconnect();
					window.removeEventListener("resize", place);
				};
			}, [open, pane]);
			react.useEffect(() => {
				if (!open || confirming) return void 0;
				const onPointerDown = (event) => {
					const target = event.target;
					if (rootRef.current?.contains(target) === true) return;
					if (cardRef.current?.contains(target) === true) return;
					setOpen(false);
				};
				document.addEventListener("pointerdown", onPointerDown, true);
				const escape = (event) => {
					if (event.key !== "Escape") return;
					event.preventDefault();
					event.stopPropagation();
					if (pane === "model") setPane("effort");
					else {
						setOpen(false);
						rootRef.current?.focus();
					}
				};
				document.addEventListener("keydown", escape, true);
				return () => {
					document.removeEventListener("pointerdown", onPointerDown, true);
					document.removeEventListener("keydown", escape, true);
				};
			}, [
				open,
				confirming,
				pane
			]);
			const chooseModel = (group, model) => {
				setNotice(null);
				const effort = model?.reasoning?.defaultEffort;
				const selection = {
					provider: group.id,
					model: model.id,
					...effort === void 0 ? {} : { reasoningEffort: effort }
				};
				if (!(current !== null && current.provider === selection.provider && current.model === selection.model)) select(selection).then((result) => {
					if (result !== void 0 && result !== null && result.ok === false) setNotice(`${result.error?.code ?? "error"}: ${result.error?.message ?? "选择失败"}`);
					else {
						setAccepted(selection);
						setPane("effort");
					}
				}).catch((error) => {
					console.error(LOG, "model selection failed", error);
					setNotice(String(error?.message ?? error));
				});
				else setPane("effort");
			};
			const triggerChevron = (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, {
				className: `tsl-triggerChevron${open ? " tsl-triggerChevronOpen" : ""}`,
				size: 12,
				"aria-hidden": true
			});
			const trigger = (0, react_jsx_runtime.jsxs)("button", {
				ref: rootRef,
				type: "button",
				className: "tsl-trigger",
				disabled: locked === true || available !== true,
				"aria-label": "选择模型 " + modelLabel,
				"aria-expanded": open,
				"aria-busy": busy,
				title: supported ? `${modelLabel} · ${activeLabel}` : modelLabel,
				onClick: () => {
					setNotice(null);
					setPane("effort");
					setOpen((value) => !value);
				},
				children: [
					(0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconDataOutlineRegular, {
						size: 16,
						className: "tsl-icon"
					}),
					(0, react_jsx_runtime.jsx)("span", {
						className: "tsl-triggerModel",
						children: modelLabel
					}),
					supported ? (0, react_jsx_runtime.jsx)("span", {
						className: "tsl-triggerDot",
						children: "·"
					}) : null,
					supported ? (0, react_jsx_runtime.jsx)("span", {
						className: "tsl-triggerLevel",
						children: waiting ? "…" : activeLabel
					}) : null,
					triggerChevron
				]
			});
			if (!open) return (0, react_jsx_runtime.jsx)("div", {
				className: "tsl-root",
				children: trigger
			});
			const scale = (0, react_jsx_runtime.jsx)("div", {
				className: "tsl-scale",
				children: efforts.map((level, at) => (0, react_jsx_runtime.jsx)("span", {
					className: "tsl-scaleItem",
					"data-active": at === index,
					style: { left: centerOf(at, efforts.length) },
					children: level?.name ?? level?.id
				}, level?.id ?? at))
			});
			const track = (0, react_jsx_runtime.jsxs)("div", {
				ref: trackRef,
				className: "tsl-trackWrap",
				role: "slider",
				tabIndex: inert ? -1 : 0,
				"aria-label": "推理强度",
				"aria-valuemin": 0,
				"aria-valuemax": Math.max(0, efforts.length - 1),
				"aria-valuenow": Math.max(0, index),
				"aria-valuetext": activeLabel,
				"aria-disabled": inert,
				"data-inert": unavailable || waiting,
				onPointerDown: (event) => {
					if (inert) return;
					event.preventDefault();
					event.currentTarget.focus?.({ preventScroll: true });
					try {
						event.currentTarget.setPointerCapture(event.pointerId);
					} catch {}
					const next = effortAt(event.clientX);
					setPreview(next ?? null);
				},
				onPointerMove: (event) => {
					if (inert || event.buttons !== 1) return;
					const next = effortAt(event.clientX);
					setPreview(next ?? null);
				},
				onPointerUp: (event) => {
					if (inert) return;
					endDrag(event);
				},
				onPointerCancel: () => setPreview(null),
				onKeyDown,
				children: [(0, react_jsx_runtime.jsxs)("div", {
					className: "tsl-track",
					children: [
						(0, react_jsx_runtime.jsx)("div", {
							className: "tsl-fill",
							"data-mode": mode,
							style: {
								width: centerOf(Math.max(0, index), Math.max(1, efforts.length)),
								opacity: isOff ? .45 : 1
							}
						}),
						(0, react_jsx_runtime.jsx)("div", {
							className: "tsl-ticks",
							children: efforts.map((level, at) => (0, react_jsx_runtime.jsx)("span", {
								className: "tsl-tick",
								style: { left: centerOf(at, efforts.length) }
							}, `tick-${level?.id ?? at}`))
						}),
						(0, react_jsx_runtime.jsx)("div", {
							className: "tsl-thumb",
							style: { left: centerOf(Math.max(0, index), Math.max(1, efforts.length)) }
						})
					]
				})]
			});
			const effortPane = (0, react_jsx_runtime.jsxs)("div", { children: [
				(0, react_jsx_runtime.jsxs)("div", {
					className: "tsl-bar",
					children: [(0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "tsl-modelRow",
						disabled: locked || waiting,
						onClick: () => setPane("model"),
						children: [(0, react_jsx_runtime.jsx)("span", {
							className: "tsl-modelName",
							children: modelLabel
						}), (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronRightOutlineRegular, {
							size: 14,
							"aria-hidden": true
						})]
					}), props.saveTeam && (0, react_jsx_runtime.jsx)(props.TeamButton, {
						...props,
						locked: locked || waiting,
						confirming,
						confirmDisable,
						report: setNotice
					})]
				}),
				supported ? track : null,
				supported ? scale : null,
				notice !== null ? (0, react_jsx_runtime.jsx)("div", {
					className: "tsl-failure",
					role: "alert",
					children: notice
				}) : null
			] });
			const modelPane = [
				(0, react_jsx_runtime.jsx)(ModelPane, {
					groups,
					current,
					busy: locked || busy,
					choose: chooseModel,
					t: props.modelText
				}, "models"),
				...failures.map((failure) => (0, react_jsx_runtime.jsx)("div", {
					className: "tsl-failure",
					children: failure.name + ": " + failure.message
				}, "failure/" + failure.id)),
				notice && (0, react_jsx_runtime.jsx)("div", {
					className: "tsl-failure",
					role: "alert",
					children: notice
				}, "notice")
			];
			const card = (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.MenuSurface, {
				"data-model-menu": "",
				"data-picker": pane === "model" ? "" : void 0,
				ref: cardRef,
				className: "tsl-card",
				role: "group",
				"aria-label": "模型与推理强度",
				style: placement === null ? {
					left: 0,
					bottom: 0,
					visibility: "hidden"
				} : placement,
				children: pane === "model" ? modelPane : effortPane
			});
			const portal = typeof document === "undefined" ? card : (0, react_dom.createPortal)(card, document.body);
			return (0, react_jsx_runtime.jsxs)("div", {
				className: "tsl-root",
				children: [trigger, portal]
			});
		}
		/**
		* Services this plugin needs.
		*
		* `remote` and `remote.session` are not used directly — they are required
		* because `ctx.modelDirectories` hands back a cordis *traceable* proxy whose
		* `.ctx` is rebound to the ACCESSING context. `directoryFor()` then reads
		* `this.ctx.remote.session` against this plugin's context, so the dependency
		* must be declared here or cordis throws
		* `cannot get property "remote.session" without inject`. The shipped
		* ui-model-selection plugin declares the same pair for the same reason.
		*/
		/** The composer seat this plugin shadows. */
		const SLOT = "conversation.input.model";
		/** Register just below the shipped selector: the lowest priority renders. */
		const BASE_PRIORITY = -1;
		/**
		* Priority slots this plugin will retreat through before giving up.
		*
		* The Host hot-reloads a client bundle whenever its file changes, and a
		* `single` slot REFUSES a second registration at an occupied priority. A
		* generation whose predecessor was not disposed therefore cannot register
		* at all, `apply()` fails, and the seat silently reverts to the shipped
		* selector until a full page reload — the "it loaded, then it vanished"
		* failure. Retreating to a lower priority always still shadows the shipped
		* seat (lowest renders), so a leaked generation is inert instead of fatal.
		*/
		const MAX_GENERATIONS = 24;
		/** Abdication recoveries allowed per plugin load, so a hard crash cannot spin. */
		const MAX_RECOVERIES = 3;
		/** Diagnostics retained for DevTools inspection. */
		const diagnostics = [];
		const record = (phase, error) => {
			const entry = {
				at: (/* @__PURE__ */ new Date()).toISOString(),
				phase,
				message: String(error?.message ?? error),
				stack: typeof error?.stack === "string" ? error.stack.split("\n").slice(0, 6).join("\n") : void 0
			};
			diagnostics.push(entry);
			if (diagnostics.length > 20) diagnostics.shift();
			console.error(`${LOG} ${phase} failed`, error);
			publishDiagnostics();
			showNotice(entry);
			return entry;
		};
		/** Expose the log where a DevTools one-liner can read it. */
		const publishDiagnostics = () => {
			try {
				globalThis.__dshThinkingSlider = {
					diagnostics,
					plugin: "dsh-thinking-slider"
				};
			} catch {}
		};
		/** One visible, dismissible notice per page load: an invisible failure is unfixable. */
		let noticeShown = false;
		const showNotice = (entry) => {
			if (noticeShown || typeof document === "undefined" || document.body === null) return;
			noticeShown = true;
			try {
				const box = document.createElement("div");
				box.setAttribute("data-plugin", "dsh-thinking-slider");
				box.style.cssText = [
					"position:fixed",
					"right:16px",
					"bottom:16px",
					"z-index:2147483000",
					"max-width:420px",
					"padding:10px 12px",
					"border-radius:10px",
					"background:var(--dsw-alias-bg-layer-1)",
					"color:var(--dsw-alias-state-error-primary)",
					"font:12px/18px ui-monospace,monospace",
					"box-shadow:var(--dsw-elevation-prominent)",
					"white-space:pre-wrap"
				].join(";");
				box.textContent = `dsh-thinking-slider ${entry.phase} 失败：\n${entry.message}\n\n每页只弹第一条错误；其余（含更早的）都在 __dshThinkingSlider.diagnostics 里，
Console 里跑 copy(JSON.stringify(__dshThinkingSlider, null, 2)) 即可取到。
（截图给我即可定位；点此关闭）`;
				box.addEventListener("click", () => box.remove());
				document.body.appendChild(box);
			} catch {}
		};
		/**
		* The Settings → General row that picks the rail mode.
		*
		* Reads the module-level mode store directly, so it needs neither a Host
		* Config namespace nor a slot store: `settings.general.item` renders every
		* registration unconditionally.
		*/
		function ModeRow() {
			const mode = useMode();
			return (0, react_jsx_runtime.jsxs)("div", {
				className: "tsl-setting",
				children: [(0, react_jsx_runtime.jsxs)("div", {
					className: "tsl-settingText",
					children: [(0, react_jsx_runtime.jsx)("span", {
						className: "tsl-settingTitle",
						children: "推理滑块"
					}), (0, react_jsx_runtime.jsx)("span", {
						className: "tsl-settingHint",
						children: MODE_HINTS[mode] ?? MODE_HINTS.particle
					})]
				}), (0, react_jsx_runtime.jsx)("div", {
					className: "tsl-seg",
					role: "radiogroup",
					"aria-label": "推理滑块模式",
					children: MODES.map((id) => (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						role: "radio",
						"aria-checked": mode === id,
						"data-active": mode === id,
						className: "tsl-segChoice",
						title: MODE_HINTS[id],
						onClick: () => setMode(id),
						children: MODE_LABELS[id]
					}, id))
				})]
			});
		}
		function register(ctx, teamButton) {
			try {
				try {
					ctx.slots.inject("settings.general.item", () => ctx.slots.register({
						name: "settings.general.item",
						id: "thinking-slider-mode",
						order: 12
					}, ModeRow));
				} catch (error) {
					record("settings-row", error);
				}
				ctx.inject([
					"slots",
					"modelDirectories",
					"remote.agentTeams"
				], (scope) => {
					const slots = scope.slots;
					const sessions = scope.sessions;
					const models = scope.modelDirectories;
					let recoveries = 0;
					let handle = null;
					let stopped = false;
					/**
					* Whether the seat's slot currently has a live declaration.
					*
					* `conversation.input.model` is declared by ui-conversation's composer
					* bar, NOT by this plugin, and the two plugins' `apply()` order is not
					* guaranteed. Registering while it is undeclared throws
					* `slot "..." is not declared`, so registration is gated on this flag
					* rather than merely on the mode: a profile that applies this plugin
					* first must not be able to reach `register()` at all.
					*/
					let declared = false;
					/**
					* The per-session face handed to the seat.
					*
					* This runs OUTSIDE the seat's React error boundary, so a throw here
					* retires the slot entry outright — the seat would disappear with no
					* fallback at all. The directory genuinely throws for a session whose
					* scope or binding is not resolvable yet, so degrade instead.
					*/
					const face = (sessionId) => {
						try {
							const directory = models.directoryFor(sessionId);
							const address = sessions.subagentAddress(sessionId);
							const available = address === void 0 || address.mode === "continuable";
							return {
								available,
								sessionId,
								TeamButton: teamButton,
								modelText: ctx.locale?.bind("model"),
								translate: ctx.locale?.bind("agent-team"),
								saveTeam: scope.remote?.agentTeams && ((enabled) => scope.remote.agentTeams.setEnabled(sessionId, enabled)),
								directory: directory.store,
								load: () => {
									if (available) directory.load().catch(() => {});
								},
								select: (selection) => available ? directory.select(selection) : Promise.resolve(void 0)
							};
						} catch (error) {
							record("inject", error);
							return {
								available: false,
								directory: void 0,
								load: () => {},
								select: () => Promise.resolve(void 0)
							};
						}
					};
					/**
					* Claim the lowest free priority at or below the base.
					*
					* The walk restarts from the base on every call — deliberately NOT a
					* shared counter. Disposing our own registration frees its priority, so
					* a counter would march the seat down one step per remount (mode
					* switches, hot reloads) and eventually exhaust the budget, at which
					* point the seat would silently vanish. Only a priority still held by a
					* genuinely leaked predecessor makes the walk step down.
					*/
					const register = () => {
						for (let attempt = 0; attempt < MAX_GENERATIONS; attempt += 1) try {
							handle = slots.register({
								name: SLOT,
								priority: BASE_PRIORITY - attempt,
								inject: face
							}, (props) => (0, react_jsx_runtime.jsx)(SeatBoundary, { face: props }));
							return handle;
						} catch (error) {
							if (!/already has a registration/.test(String(error?.message ?? ""))) {
								record("register", error);
								throw error;
							}
						}
						record("register", /* @__PURE__ */ new Error(`no free priority after ${MAX_GENERATIONS} attempts`));
						return null;
					};
					const mountSeat = () => {
						if (stopped || handle !== null || !declared) return handle;
						if (getMode() === "official") return null;
						handle = register();
						return handle;
					};
					const unmountSeat = () => {
						if (handle === null) return;
						try {
							handle();
						} catch {}
						handle = null;
					};
					/** Put the seat back after the renderer retired it for a crash. */
					const recover = (error) => {
						record("entry-error", error);
						if (stopped || recoveries >= MAX_RECOVERIES) return;
						recoveries += 1;
						unmountSeat();
						mountSeat();
					};
					const stopErrors = typeof slots.onEntryError === "function" ? slots.onEntryError((key, _entry, error, info) => {
						if (key !== SLOT || info?.abdicated !== true) return;
						if (getMode() === "official") return;
						recover(error);
					}) : void 0;
					/**
					* Mount or unmount the seat to match the current mode.
					*
					* `official` hands the composer back to the shipped selector by simply
					* not registering: an absent entry lets the lower-priority shipped one
					* render, which is why no placeholder is needed. Re-registering after
					* a mode switch reuses the freed base priority.
					*/
					const syncMode = () => {
						if (stopped) return;
						if (getMode() === "official") unmountSeat();
						else mountSeat();
					};
					const stopMode = subscribeMode(syncMode);
					/**
					* The one path that can turn registration on.
					*
					* SlotService.inject runs its callback synchronously when the
					* declaration already exists, and again for every later declaration
					* lifetime (collapse disposes it first). Both the first arrival and a
					* re-declaration therefore land here, and both respect the mode.
					*/
					const stopInject = slots.inject(SLOT, () => {
						declared = true;
						syncMode();
						return () => {
							declared = false;
							unmountSeat();
						};
					});
					return () => {
						stopped = true;
						try {
							stopMode();
						} catch {}
						try {
							stopInject?.();
						} catch {}
						try {
							stopErrors?.();
						} catch {}
						try {
							handle?.();
						} catch {}
						handle = null;
					};
				});
			} catch (error) {
				record("apply", error);
			}
		}
		// src/client.tsx
		const inject = [
			"slots",
			"sessions",
			"locale",
			"remote",
			"remote.session",
			"remote.models",
			"remote.subagents"
		];
		function TeamButton(props) {
			const { sessionId, useProjection, saveTeam, translate: t, confirming, confirmDisable } = props;
			const child = props.useSession((s) => s.subagent !== null);
			const listedChild = props.useSessions((s) => s.byId[sessionId]?.origin === "subagent");
			const team = useProjection("agentTeam");
			const model = useProjection("modelSelection");
			const [saving, setSaving] = (0, react.useState)(false);
			const [failure, setFailure] = (0, react.useState)("");
			if (child || listedChild || !team || !saveTeam) return null;
			const disabled = props.locked || saving || !model;
			const label = t("command.title");
			async function save(enabled) {
				if (disabled || !saveTeam) return;
				props.report(null);
				setFailure("");
				setSaving(true);
				try {
					const result = await saveTeam(enabled);
					if (!result.ok) throw new Error(result.error.message);
					confirmDisable(false);
				} catch (error) {
					const message = t("mode.failed", { message: error instanceof Error ? error.message : String(error) });
					if (confirming) setFailure(message);
					else props.report(message);
				} finally {
					setSaving(false);
				}
			}
			const cancel = () => {
				if (!saving) {
					setFailure("");
					confirmDisable(false);
				}
			};
			return /* @__PURE__ */ react.default.createElement(react.default.Fragment, null, /* @__PURE__ */ react.default.createElement("button", {
				type: "button",
				className: "tsl-team",
				"aria-label": label,
				"aria-pressed": team.enabled,
				title: label + " · " + t(team.enabled ? "mode.on" : "mode.off"),
				disabled,
				onClick: () => team.enabled && model?.lastUsed != null ? confirmDisable(true) : void save(!team.enabled)
			}, /* @__PURE__ */ react.default.createElement(_deepseek_ai_dsh_client_ui_primitives.IconAgentsOutlineRegular, {
				size: 18,
				"aria-hidden": "true"
			})), confirming && /* @__PURE__ */ react.default.createElement(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: true,
				tone: "warning",
				title: t("disable.title"),
				closeLabel: t("disable.close"),
				onClose: cancel,
				footer: /* @__PURE__ */ react.default.createElement(react.default.Fragment, null, /* @__PURE__ */ react.default.createElement(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					disabled: saving,
					"data-modal-autofocus": true,
					onClick: cancel
				}, t("disable.cancel")), /* @__PURE__ */ react.default.createElement(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "primary",
					disabled,
					onClick: () => void save(false)
				}, t("disable.confirm")))
			}, /* @__PURE__ */ react.default.createElement("p", null, t("disable.description")), /* @__PURE__ */ react.default.createElement("p", null, t("disable.warning")), failure && /* @__PURE__ */ react.default.createElement("p", { role: "alert" }, failure)));
		}
		function apply(ctx) {
			register(ctx, TeamButton);
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map