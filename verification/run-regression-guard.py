# Run exactly the commands in checks/regression.sh, with one shared clean TS compilation.
import concurrent.futures, pathlib, re, shlex, subprocess, tempfile, time, sys
root=pathlib.Path(__file__).resolve().parent.parent
log=root/'verification'/'rc17-guard'/'regression-final.log'
with tempfile.TemporaryDirectory(prefix='pitch-rc17-') as out:
    start=time.monotonic()
    result=subprocess.run(['tsc','--project','checks/tsconfig.regression.json','--outDir',out],cwd=root,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
    (root/'verification'/'rc17-guard'/'regression-compile.log').write_text(result.stdout+f'\nexit {result.returncode}\n')
    if result.returncode: sys.exit(result.returncode)
    jobs=[]
    for line in (root/'checks/regression.sh').read_text().splitlines():
        if line.startswith('for pair in '):
            for pair in line.split('for pair in ',1)[1].split(';')[0].split():
                name,engine=pair.split(':');jobs.append((name,['node',f'checks/{name}.cjs',f'{out}/game/{engine}.js']))
        elif line.startswith('for check in '):
            for name in line.split('for check in ',1)[1].split(';')[0].split(): jobs.append((name,['node',f'checks/{name}.cjs',out]))
        elif line.startswith('node checks/'):
            cmd=shlex.split(line.split(' > ')[0].replace('$out',out));jobs.append((pathlib.Path(cmd[1]).stem,cmd))
    assert len(jobs)==64,len(jobs)
    def run(job):
        name,cmd=job;t=time.monotonic();p=subprocess.run(cmd,cwd=root,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
        return name,p.returncode,p.stdout,time.monotonic()-t
    failures=0
    with log.open('w') as fp, concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        fp.write(f'Clean core compile exit 0; {len(jobs)} commands from checks/regression.sh; 4 workers\n');fp.flush()
        for future in concurrent.futures.as_completed([pool.submit(run,job) for job in jobs]):
            name,code,output,seconds=future.result();failures+=code!=0
            fp.write(f'\n=== {name}: exit {code} ({seconds:.1f}s) ===\n{output}\n');fp.flush()
        fp.write(f'\nTOTAL {len(jobs)}; passed {len(jobs)-failures}; failed {failures}; elapsed {time.monotonic()-start:.1f}s\n')
    sys.exit(bool(failures))
