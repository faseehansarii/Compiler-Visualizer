function run(source) {
    const tokens = lexer(source);
    const ast = parser(tokens);
    const result = evaluate(ast,{});
    return { tokens, ast, result };
}

const sourceEl = document.getElementById('source');
const lineNumsEl = document.getElementById('line-numbers');

function updateLineNumbers() {
    const lines = sourceEl.value.split('\n');
    lineNumsEl.innerHTML = lines.map((_, i) => `<span>${i + 1}</span>`).join('');
}

sourceEl.addEventListener('input', updateLineNumbers);
updateLineNumbers();


const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const target = btn.dataset.tab;

        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));

        btn.classList.add('active');
        document.getElementById('tab-' + target).classList.add('active');
    });
});

//run button
let runBtn=document.querySelector(".run");
runBtn.addEventListener("click",function(){
    const source = document.getElementById('source').value;
    printLog.length = 0;  
    animatePipeline();
    try {
        const result = run(source);
        displayTokens(result.tokens);
        displayParseTree(result.ast);
        displayAST(result.ast);
        displayOutput(result.result);
        showNoErrors();
    } catch (error) {
        displayError(error.message);
    }
})

//reset
let resetBtn = document.querySelector(".reset");
resetBtn.addEventListener("click", function () {
    // clear editor
    document.getElementById('source').value = '';
    updateLineNumbers();

    // clear all tabs
    document.getElementById('token-body').innerHTML = '';
    document.getElementById('parsetree-output').textContent = '';
    document.getElementById('ast-svg').innerHTML = '';
    document.getElementById('result-value').innerHTML = '—';
    document.getElementById('error-list').innerHTML = '';

    // reset errors tab
    document.getElementById('no-errors').style.display = 'flex';
    document.getElementById('error-list').style.display = 'none';

    // reset pipeline
    document.querySelectorAll('.pipeline-stage').forEach(s => s.classList.remove('active'));

    // switch back to tokens tab
    document.querySelector('[data-tab="tokens"]').click();
});

//tokens
function displayTokens(tokens) {
    const tbody = document.getElementById('token-body');
    tbody.innerHTML = ''
    const filtered = tokens.filter(token => token.type !== TokenType.EOF);;

    filtered.forEach(function(filter){
        let tr=document.createElement("tr");
        let td1 = document.createElement('td');
        let td2 = document.createElement('td');
        let td3 = document.createElement('td');
        td1.innerHTML = filter.value;
        td2.innerHTML = `<span class="type-badge badge-${filter.type.toLowerCase()}">${filter.type}</span>`;
        td3.innerHTML = filter.value;
        tr.append(td1);
        tr.append(td2);
        tr.append(td3);
        tbody.append(tr);
    });
    
}

//parse tree
function buildTreeString(node, prefix, isLast) {
    prefix = prefix || '';
    isLast = isLast === undefined ? true : isLast;

    const branch = prefix === '' ? '' : (isLast ? '└── ' : '├── ');
    const childPrefix = prefix + (isLast ? '    ' : '│   ');

    if (node.type === 'Number') {
        return prefix + branch + 'Number (' + node.left + ')\n';
    }
    else if (node.type === 'BinaryExpr') {
        let result = '';
        result += prefix + branch + 'BinaryExpr (' + node.operator + ')\n';
        result += buildTreeString(node.left, childPrefix, false);
        result += buildTreeString(node.right, childPrefix, true);
        return result;
    }
    else if (node.type === 'VarDecl') {
        let result = '';
        result += prefix + branch + 'VarDecl (' + node.left + ')\n';
        result += buildTreeString(node.right, childPrefix, true);
        return result;
    }
    else if (node.type === 'Program') {
        let result = prefix + branch + 'Program\n';
        node.left.forEach((stmt, i) => {
            const last = i === node.left.length - 1;
            result += buildTreeString(stmt, childPrefix, last);
        });
        return result;
    }
    else if (node.type === 'Identifier') {
        return prefix + branch + 'Identifier (' + node.left + ')\n';
    }
    else if (node.type === 'Print') {
        return prefix + branch + 'Print (' + node.right + ')\n';
    }
    else if (node.type === 'IfElse') {
        let result = '';
        result += prefix + branch + 'IfElse\n';
        result += buildTreeString(node.operator, childPrefix, false);
        node.left.forEach((stmt, i) => {
            result += buildTreeString(stmt, childPrefix, false);
        });
        node.right.forEach((stmt, i) => {
            const last = i === node.right.length - 1;
            result += buildTreeString(stmt, childPrefix, last);
        });
        return result;
    }
}
function displayParseTree(ast){
    let parseTree = document.querySelector("#parsetree-output");
    parseTree.textContent=buildTreeString(ast);
}

//AST 
//converter function
function astToD3(node) {
    if (node.type === 'Number') {
        return {
            name: node.left,
            type: 'number'
        };
    }
    else if (node.type === 'BinaryExpr') {
        return {
            name: node.operator,
            type: 'operator',
            children: [
                astToD3(node.left),
                astToD3(node.right)
            ]
        };
    }
    else if (node.type === 'VarDecl') {
        return {
            name: 'let ' + node.left,
            type: 'vardecl',
            children: [astToD3(node.right)]
        };
    }
    else if (node.type === 'Program') {
        return {
            name: 'Program',
            type: 'program',
            children: node.left.map(stmt => astToD3(stmt))
        };
    }
    else if (node.type === "Identifier"){
        return {
            name: node.left,
            type: 'identifier'
        };
    }
    else if (node.type === "Print") {
        return {
            name: 'print',
            type: 'print',
            children: [astToD3(node.right)]
        };
    }
    else if (node.type === 'IfElse') {
        return {
            name: 'if',
            type: 'ifelse',
            children: [
                astToD3(node.operator),
                {
                    name: 'then',
                    type: 'block',
                    children: node.left.map(stmt => astToD3(stmt))
                },
                {
                    name: 'else',
                    type: 'block',
                    children: node.right.map(stmt => astToD3(stmt))
                }
            ]
        };
    }
}

function displayAST(ast) {
    const container = document.getElementById('ast-svg');
    container.innerHTML = '';

    const width = Math.max(container.clientWidth, 800);
    const height = 600;

    const svg = d3.select('#ast-svg')
        .attr('width', width)
        .attr('height', height)
        .style('overflow', 'auto');

    const root = d3.hierarchy(astToD3(ast));

    const treeLayout = d3.tree().size([width - 100, height - 120]);
    treeLayout(root);

    svg.selectAll('line')
        .data(root.links())
        .enter()
        .append('line')
        .attr('x1', d => d.source.x + 50)
        .attr('y1', d => d.source.y + 60)
        .attr('x2', d => d.target.x + 50)
        .attr('y2', d => d.target.y + 60)
        .attr('stroke', '#2a2a3a')
        .attr('stroke-width', 2);

    const nodes = svg.selectAll('g')
        .data(root.descendants())
        .enter()
        .append('g')
        .attr('transform', d => `translate(${d.x + 50}, ${d.y + 60})`);

    nodes.append('circle')
        .attr('r', 24)
        .attr('fill', d => d.data.type === 'number' ? '#1a3a2a' : '#2a1f4a')
        .attr('stroke', d => d.data.type === 'number' ? '#34d399' : '#7c6fff')
        .attr('stroke-width', 2);

    nodes.append('text')
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'central')
        .attr('fill', d => d.data.type === 'number' ? '#34d399' : '#a78bfa')
        .attr('font-size', '12px')
        .attr('font-family', 'monospace')
        .text(d => d.data.name);
}

//error
function showNoErrors() {
    let errorList = document.querySelector("#error-list");
    let noError = document.querySelector("#no-errors");
    errorList.style.display = 'none';
    noError.style.display = 'flex';

}
function displayError(message) {
    let errorList = document.querySelector("#error-list");
    let noError = document.querySelector("#no-errors");
    errorList.style.display = 'flex';
    errorList.innerHTML = message;
    noError.style.display = 'none';
    document.querySelector('[data-tab="errors"]').click();

}

//output
function displayOutput(result) {
    let resultValue = document.querySelector("#result-value");
    if (printLog.length > 0) {
        resultValue.innerHTML = printLog.join('<br>');
    } else {
        resultValue.innerHTML = result ?? '—';  // fallback to evaluated result or dash
    }
}

//pipeline
function animatePipeline() {
    const stages = document.querySelectorAll('.pipeline-stage');
    stages.forEach(s => s.classList.remove('active'));

    stages.forEach((stage, i) => {
        setTimeout(() => {
            stage.classList.add('active');
        }, i * 600);
    });
}

//help modal
document.getElementById('help-btn').addEventListener('click', function () {
    document.getElementById('help-overlay').style.display = 'flex';
});

document.getElementById('help-close').addEventListener('click', function () {
    document.getElementById('help-overlay').style.display = 'none';
});

document.getElementById('help-overlay').addEventListener('click', function (e) {
    if (e.target === this) this.style.display = 'none';
});