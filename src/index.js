/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Blockly from 'blockly';
import {blocks} from './blocks/text';
import {forBlock} from './generators/javascript';
import {javascriptGenerator} from 'blockly/javascript';
import {pythonGenerator} from 'blockly/python';
import {save, load} from './serialization';
import {toolbox} from './toolbox';
import './index.css';

// import * as Interp from './acorn_interpreter';
// const Interpreter = Interp.default || Interp;
const Interpreter = require('./acorn_interpreter');
console.log(Interpreter);

const langMenu = document.getElementById("langDropDown");

const lang = ["js", "py"];
let generator = javascriptGenerator;

langMenu.addEventListener("change", function(event){
	const value = event.target.value;
	if(value == 'js'){
		generator = javascriptGenerator;
	}else if(value == 'py'){
		generator = pythonGenerator;
	}
	runCode();
});

// Register the blocks and generator with Blockly
Blockly.common.defineBlocks(blocks);
//Object.assign(generator.forBlock, forBlock);

// Set up UI elements and inject Blockly
const codeDiv = document.getElementById('generatedCode').firstChild;
const outputDiv = document.getElementById('output');
const blocklyDiv = document.getElementById('blocklyDiv');
const ws = Blockly.inject(blocklyDiv, {toolbox});

// This function resets the code and output divs, shows the
// generated code from the workspace, and evals the code.
// In a real application, you probably shouldn't use `eval`.
const runCode = () => {
	
	const code = generator.workspaceToCode(ws);
	codeDiv.innerText = code;
	outputDiv.innerHTML = '';

	try {
		const myInterpreter = new Interpreter(code, initApi);
		myInterpreter.run();
	} catch (error) {
		console.log(error);
	}

};

// Load the initial state from storage and run the code.
load(ws);
runCode();

// Every time the workspace changes state, save the changes to storage.
ws.addChangeListener((e) => {
  // UI events are things like scrolling, zooming, etc.
  // No need to save after one of these.
  if (e.isUiEvent) return;
  save(ws);
});

// Whenever the workspace changes meaningfully, run the code again.
ws.addChangeListener((e) => {
  // Don't run the code when the workspace finishes loading; we're
  // already running it once when the application starts.
  // Don't run the code during drags; we might have invalid state.
  if (
    e.isUiEvent ||
    e.type == Blockly.Events.FINISHED_LOADING ||
    ws.isDragging()
  ) {
    return;
  }
  runCode();
});

function initApi(interpreter, globalObject) {
  // Add an API function for the alert() block.
  var wrapper = function (text) {
    return alert(arguments.length ? text : '');
  };
  interpreter.setProperty(
    globalObject,
    'alert',
    interpreter.createNativeFunction(wrapper),
  );

  // Add an API function for the prompt() block.
  wrapper = function (text) {
    return prompt(text);
  };
  interpreter.setProperty(
    globalObject,
    'prompt',
    interpreter.createNativeFunction(wrapper),
  );
}