// Global data storage
let allData = [];
let categories = [];
let currentCategory = '';
let currentValues = new Set();

// Load CSV data
async function loadData() {
    try {
        const loadingDiv = document.getElementById('visualization');
        loadingDiv.innerHTML = '<div class="loading">Loading CSV file...</div>';
        
        const response = await fetch('df_summaries.csv');
        if (!response.ok) {
            throw new Error(`Failed to load CSV file: ${response.statusText}`);
        }
        
        const csvText = await response.text();
        
        // Parse CSV using PapaParse
        const parsed = Papa.parse(csvText, {
            header: true,
            skipEmptyLines: true,
            dynamicTyping: true
        });
        
        allData = parsed.data;
        console.log(`Loaded ${allData.length} rows`);
        
        // Extract unique categories
        categories = [...new Set(allData.map(row => row.category))].filter(c => c).sort();
        console.log(`Found ${categories.length} categories:`, categories);
        
        // Populate category dropdown
        const categorySelect = document.getElementById('categorySelect');
        categorySelect.innerHTML = '<option value="">-- Select a category --</option>';
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            categorySelect.appendChild(option);
        });
        
        // Set up category change handler
        categorySelect.addEventListener('change', handleCategoryChange);
        
        // Set up select all/deselect all buttons
        document.getElementById('selectAllBtn').addEventListener('click', selectAll);
        document.getElementById('deselectAllBtn').addEventListener('click', deselectAll);
        
        // Set default category to 'Citizenship Country'
        if (categories.includes('Citizenship Country')) {
            categorySelect.value = 'Citizenship Country';
            // Trigger the category change to load the visualization
            handleCategoryChange({ target: categorySelect });
        } else {
            loadingDiv.innerHTML = '<div class="loading">Select a category to view visualization</div>';
        }
        
    } catch (error) {
        console.error('Error loading data:', error);
        document.getElementById('visualization').innerHTML = 
            `<div class="error">Error loading data: ${error.message}</div>`;
    }
}

// Handle category selection change
function handleCategoryChange(event) {
    currentCategory = event.target.value;
    currentValues.clear();
    
    if (!currentCategory) {
        document.getElementById('checkboxContainer').innerHTML = 
            '<div class="loading">Select a category to see values</div>';
        document.getElementById('visualization').innerHTML = 
            '<div class="loading">Select a category to view visualization</div>';
        return;
    }
    
    // Get unique values for this category and calculate total counts
    const categoryData = allData.filter(row => row.category === currentCategory);
    const valueCounts = {};
    
    // Calculate total count for each value
    categoryData.forEach(row => {
        if (row.value && row.count !== null && row.count !== undefined) {
            const value = String(row.value);
            valueCounts[value] = (valueCounts[value] || 0) + Number(row.count);
        }
    });
    
    // Sort values by total count (descending), then alphabetically for ties
    const uniqueValues = Object.keys(valueCounts)
        .sort((a, b) => {
            // First sort by count (descending)
            if (valueCounts[b] !== valueCounts[a]) {
                return valueCounts[b] - valueCounts[a];
            }
            // If counts are equal, sort alphabetically
            return a.localeCompare(b);
        });
    
    console.log(`Category "${currentCategory}" has ${uniqueValues.length} unique values`);
    console.log('Values sorted by total count:', uniqueValues.slice(0, 5).map(v => `${v} (${valueCounts[v]})`));
    
    // Create checkboxes
    const container = document.getElementById('checkboxContainer');
    container.innerHTML = '';
    
    uniqueValues.forEach(value => {
        const checkboxItem = document.createElement('div');
        checkboxItem.className = 'checkbox-item';
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = `value-${value}`;
        checkbox.value = value;
        checkbox.addEventListener('change', handleValueChange);
        
        const label = document.createElement('label');
        label.htmlFor = `value-${value}`;
        label.textContent = value;
        
        checkboxItem.appendChild(checkbox);
        checkboxItem.appendChild(label);
        container.appendChild(checkboxItem);
    });
    
    // Auto-select first few values (up to 5) for initial display
    const valuesToSelect = uniqueValues.slice(0, Math.min(5, uniqueValues.length));
    valuesToSelect.forEach(value => {
        const checkbox = document.getElementById(`value-${value}`);
        if (checkbox) {
            checkbox.checked = true;
            currentValues.add(value);
        }
    });
    
    // Update visualization
    updateVisualization();
}

// Handle checkbox change
function handleValueChange(event) {
    const value = event.target.value;
    if (event.target.checked) {
        currentValues.add(value);
    } else {
        currentValues.delete(value);
    }
    updateVisualization();
}

// Select all checkboxes
function selectAll() {
    const checkboxes = document.querySelectorAll('#checkboxContainer input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.checked = true;
        currentValues.add(checkbox.value);
    });
    updateVisualization();
}

// Deselect all checkboxes
function deselectAll() {
    const checkboxes = document.querySelectorAll('#checkboxContainer input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.checked = false;
    });
    currentValues.clear();
    updateVisualization();
}

// Update visualization
function updateVisualization() {
    if (!currentCategory || currentValues.size === 0) {
        document.getElementById('visualization').innerHTML = 
            '<div class="loading">Select at least one value to view visualization</div>';
        return;
    }
    
    // Filter data for current category and selected values
    const filteredData = allData.filter(row => 
        row.category === currentCategory && 
        currentValues.has(row.value) &&
        row.month &&
        row.count !== null &&
        row.count !== undefined
    );
    
    if (filteredData.length === 0) {
        document.getElementById('visualization').innerHTML = 
            '<div class="error">No data available for selected values</div>';
        return;
    }
    
    // Parse dates and ensure they're in proper format
    const processedData = filteredData.map(row => {
        let monthDate;
        if (typeof row.month === 'string') {
            monthDate = new Date(row.month);
        } else if (row.month instanceof Date) {
            monthDate = row.month;
        } else {
            // Try to parse as date
            monthDate = new Date(row.month);
        }
        
        return {
            month: monthDate.toISOString().split('T')[0], // Format as YYYY-MM-DD
            value: String(row.value),
            count: Number(row.count)
        };
    }).filter(row => !isNaN(row.count) && !isNaN(new Date(row.month).getTime()));
    
    // Calculate y-axis range based on selected values
    const counts = processedData.map(d => d.count);
    const minCount = Math.min(...counts);
    const maxCount = Math.max(...counts);
    const padding = (maxCount - minCount) * 0.1; // 10% padding
    const yDomain = [
        Math.max(0, Math.floor(minCount - padding)),
        Math.ceil(maxCount + padding)
    ];
    
    console.log(`Rendering visualization with ${processedData.length} data points`);
    console.log(`Y-axis range: ${yDomain[0]} to ${yDomain[1]}`);
    
    // Get container dimensions for responsive sizing
    // Leave extra space for rotated x-axis labels (about 80px) and legend on right (about 200px)
    const vizContainer = document.getElementById('visualization');
    const containerWidth = vizContainer.clientWidth; // Account for padding
    const containerHeight = vizContainer.clientHeight; // Account for padding
    
    // Reserve space for x-axis labels (rotated) and legend
    const xAxisLabelSpace = 80; // Space for rotated x-axis labels
    const legendSpace = 200; // Space for legend on the right
    const plotWidth = containerWidth - legendSpace - 40; // Reserve space for legend and margins
    const plotHeight = containerHeight - xAxisLabelSpace - 40; // Reserve space for x-axis labels and margins
    
    // Create Vega-Lite specification with zooming enabled
    const spec = {
        $schema: 'https://vega.github.io/schema/vega-lite/v5.json',
        description: `Monthly counts for ${currentCategory}`,
        width: plotWidth,
        height: plotHeight,
        padding: { left: 10, top: 10, right: 10, bottom: 10 },
        data: {
            values: processedData
        },
        selection: {
            zoom: {
                type: 'interval',
                bind: 'scales'
            }
        },
        mark: {
            type: 'line',
            point: {
                filled: true,
                size: 60
            },
            strokeWidth: 2
        },
        encoding: {
            x: {
                field: 'month',
                type: 'temporal',
                title: 'Month',
                axis: {
                    labelAngle: -45,
                    labelAlign: 'right',
                    format: '%b %Y',
                    labelPadding: 5
                }
            },
            y: {
                field: 'count',
                type: 'quantitative',
                title: 'Count',
                axis: {
                    grid: true
                },
                scale: {
                    domain: yDomain,
                    domainMin: 0, // Prevent y-axis from going below 0
                    nice: true
                }
            },
            color: {
                field: 'value',
                type: 'nominal',
                title: 'Value',
                legend: {
                    symbolType: 'stroke',
                    labelLimit: 180,
                    orient: 'right',
                    titleLimit: 0
                }
            },
            tooltip: [
                {field: 'month', type: 'temporal', title: 'Month', format: '%b %Y'},
                {field: 'value', type: 'nominal', title: 'Value'},
                {field: 'count', type: 'quantitative', title: 'Count', format: ',d'}
            ]
        },
        config: {
            view: {
                stroke: null,
                continuousWidth: plotWidth,
                continuousHeight: plotHeight
            },
            axis: {
                labelFontSize: 10,
                titleFontSize: 12
            },
            legend: {
                labelFontSize: 9,
                titleFontSize: 11,
                columns: 1,
                orient: 'right',
                offset: 10
            }
        }
    };
    
    // Clear previous visualization
    vizContainer.innerHTML = '';
    
    // Embed the visualization
    vegaEmbed('#visualization', spec, {
        actions: {
            export: true,
            source: false,
            compiled: false,
            editor: false
        },
        renderer: 'svg',
        tooltip: {
            theme: 'light'
        }
    }).then(result => {
        console.log('Visualization rendered successfully');
        // Add instructions for zooming
        const view = result.view;
        // Zoom is enabled via the selection configuration
    }).catch(error => {
        console.error('Error rendering visualization:', error);
        document.getElementById('visualization').innerHTML = 
            `<div class="error">Error creating visualization: ${error.message}</div>`;
    });
}

// Handle window resize to update visualization
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        if (currentCategory && currentValues.size > 0) {
            updateVisualization();
        }
    }, 250); // Debounce resize events
});

// Load data when page loads
document.addEventListener('DOMContentLoaded', loadData);

