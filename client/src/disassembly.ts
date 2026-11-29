import * as vscode from 'vscode';
import * as lxbase from './langExtBase.js';

export enum DasmRange {
    All = "all",
    LastBloadDos33 = "last dos33 bload",
    LastBloadProdos = "last prodos bload",
    Range = "range"
}

enum LabelPolicy {
    None = "none",
    Some = "some",
    All = "all"
}

export type DasmParams = {
	rng_type: string,
	addrRange: [number, number],
	xc: number,
	mx: number,
	label: string
}

export class DisassemblyTool
{
	async getAddressInput(name: string,min:number,max:number,suggestion:number) : Promise<number | undefined>
	{
		const res = await vscode.window.showInputBox({
			title: 'enter ' + name + ' address',
			value: suggestion.toString(),
			validateInput: (value) => {
				const val = parseInt(value);
				if (isNaN(val))
					return "address should be a number"
				if (val < min || val > max)
					return "range is " + min + " to " + max;
				return undefined;
			}
		});
		if (!res)
			return undefined;
		return parseInt(res);
	}
	async getDisassemblyParameters(rng_type: DasmRange, minAddr: number, maxAddr: number): Promise<DasmParams | undefined> {
		// range
		const startAddr = rng_type === DasmRange.Range
			? await this.getAddressInput('starting', minAddr, maxAddr - 1, minAddr)
			: 0;
		if (startAddr === undefined) {
			return;
		}
		const endAddr = rng_type === DasmRange.Range
			? await this.getAddressInput('ending', startAddr + 1, maxAddr, maxAddr)
			: 0;
		if (endAddr === undefined) {
			return;
		}

		// processor type
		const processorConfigs: Record<string, { xc: number; mx: number }> = {
			'6502': { xc: 0, mx: 3 },
			'65C02': { xc: 1, mx: 3 },
			'65816 MX=00': { xc: 2, mx: 0 },
			'65816 MX=01': { xc: 2, mx: 1 },
			'65816 MX=10': { xc: 2, mx: 2 },
			'65816 MX=11': { xc: 2, mx: 3 },
		};
		const proc_res = await vscode.window.showQuickPick(Object.keys(processorConfigs), {title: 'Processor Target'});
		if (!proc_res) {
			return;
		}
		const { xc, mx } = processorConfigs[proc_res];
        
        // label policy
		const labelConfigs: Record<string, LabelPolicy> = {
			'label every line': LabelPolicy.All,
			'label some lines': LabelPolicy.Some,
			'label no lines': LabelPolicy.None,
		};
		const lbl_res = await vscode.window.showQuickPick(Object.keys(labelConfigs), {title: 'Label Policy'});
		if (!lbl_res)
            return;
		const label = labelConfigs[lbl_res];

        return {
            addrRange: [startAddr,endAddr],
            rng_type,
			xc,
			mx,
            label
        };
	}
	async insertCode(params:DasmParams,img:Buffer)
	{
		let content = '';
        const img_messg: number[] = Array.from(Uint8Array.from(img));
        content = await lxbase.request<string>('merlin6502.disassemble', [
            img_messg,
            params.addrRange[0],
            params.addrRange[1],
            params.rng_type,
			params.xc,
			params.mx,
            params.label
        ]);
		const verified = lxbase.verify_document();
		if (verified && content && content.length>1)
			verified.ed.edit( edit => { edit.replace(verified.ed.selection,content); });
		else if (verified)
			vscode.window.showWarningMessage('insert failed (no code found)');
		else
			vscode.window.showWarningMessage('insert failed (problem with document)');
	}
}

async function convert(cmd: string) {
	let verified = lxbase.verify_document();
	if (!verified)
		return;
	const proceed = await lxbase.proceedDespiteErrors(verified.doc,'Spot Assembly',undefined);
	if (!proceed)
		return;
	verified = lxbase.verify_document();
	if (!verified)
		return;
	const [beg, end] = lxbase.selectionToLineRange(verified.ed.selection);
	try {
		const content = await lxbase.request<string>(cmd, [
			verified.doc.getText(),
			verified.doc.uri.toString(),
			beg,
			end
		]);
		if (verified && content && content.length>1)
			verified.ed.edit(edit => {
				if (verified)
					edit.replace(verified.ed.selection, content);
			});
		else if (verified)
			vscode.window.showWarningMessage('insert failed (no code found)');
		else
			vscode.window.showWarningMessage('insert failed (problem with document)');
	} catch (error) {
		if (error instanceof Error)
			vscode.window.showErrorMessage(error.message);
	}
}

export async function toData() {
	convert('merlin6502.toData');
}

export async function toCode() {
	convert('merlin6502.toCode');
}
