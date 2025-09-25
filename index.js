     // App data storage
        let appData = {
            exercises: [],
            meals: [],
            waterIntake: 0,
            healthMetrics: {},
            dailyGoals: {
                water: 8,
                exercise: 30,
                meals: 3
            }
        };

        // Load data from localStorage on app start
        function loadData() {
            const savedData = localStorage.getItem('healthAppData');
            if (savedData) {
                appData = { ...appData, ...JSON.parse(savedData) };
            }
            updateDashboard();
            updateWaterTracker();
            updateExerciseHistory();
            updateNutritionHistory();
        }

        // Save data to localStorage
        function saveData() {
            localStorage.setItem('healthAppData', JSON.stringify(appData));
        }

        // Tab switching functionality
        function showTab(tabName) {
            // Hide all tabs
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            
            // Remove active class from all buttons
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            
            // Show selected tab
            document.getElementById(tabName).classList.add('active');
            
            // Add active class to clicked button
            event.target.classList.add('active');
        }

        // Exercise form handling
        document.getElementById('exerciseForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const exercise = {
                id: Date.now(),
                type: document.getElementById('exerciseType').value,
                duration: parseInt(document.getElementById('exerciseDuration').value),
                intensity: document.getElementById('exerciseIntensity').value,
                notes: document.getElementById('exerciseNotes').value,
                date: new Date().toLocaleDateString(),
                time: new Date().toLocaleTimeString()
            };
            
            appData.exercises.push(exercise);
            saveData();
            updateDashboard();
            updateExerciseHistory();
            
            // Reset form
            this.reset();
            
            alert('Exercise logged successfully! 💪');
        });

        // Nutrition form handling
        document.getElementById('nutritionForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const meal = {
                id: Date.now(),
                type: document.getElementById('mealType').value,
                description: document.getElementById('mealDescription').value,
                calories: document.getElementById('calories').value || 'Not specified',
                healthyRating: document.getElementById('healthyRating').value,
                date: new Date().toLocaleDateString(),
                time: new Date().toLocaleTimeString()
            };
            
            appData.meals.push(meal);
            saveData();
            updateDashboard();
            updateNutritionHistory();
            
            // Reset form
            this.reset();
            
            alert('Meal logged successfully! 🍽️');
        });

        // BMI Calculator
        document.getElementById('bmiForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const weight = parseFloat(document.getElementById('weight').value);
            const height = parseFloat(document.getElementById('height').value) / 100; // Convert cm to m
            
            const bmi = weight / (height * height);
            const roundedBMI = Math.round(bmi * 10) / 10;
            
            let category, className;
            if (bmi < 18.5) {
                category = 'Underweight';
                className = 'bmi-underweight';
            } else if (bmi < 25) {
                category = 'Normal weight';
                className = 'bmi-normal';
            } else if (bmi < 30) {
                category = 'Overweight';
                className = 'bmi-overweight';
            } else {
                category = 'Obese';
                className = 'bmi-obese';
            }
            
            appData.healthMetrics.bmi = roundedBMI;
            appData.healthMetrics.weight = weight;
            appData.healthMetrics.height = height * 100;
            saveData();
            updateDashboard();
            
            document.getElementById('bmiResult').innerHTML = `
                <div class="bmi-result ${className}">
                    <h3>Your BMI: ${roundedBMI}</h3>
                    <p>Category: ${category}</p>
                </div>
            `;
        });

        // Health metrics form
        document.getElementById('healthForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            appData.healthMetrics = {
                ...appData.healthMetrics,
                bloodPressureSys: document.getElementById('bloodPressureSys').value,
                bloodPressureDia: document.getElementById('bloodPressureDia').value,
                heartRate: document.getElementById('heartRate').value,
                sleepHours: document.getElementById('sleepHours').value,
                lastUpdated: new Date().toLocaleDateString()
            };
            
            saveData();
            alert('Health metrics saved successfully! ❤️');
            this.reset();
        });

        // Water tracker functionality
        function initWaterTracker() {
            const container = document.getElementById('waterGlassesContainer');
            container.innerHTML = '';
            
            for (let i = 0; i < 8; i++) {
                const glass = document.createElement('div');
                glass.className = 'water-glass';
                glass.onclick = () => toggleWaterGlass(i);
                container.appendChild(glass);
            }
        }

        function toggleWaterGlass(index) {
            if (index < appData.waterIntake) {
                // Remove water (decrease count)
                appData.waterIntake = index;
            } else {
                // Add water (increase count to this glass)
                appData.waterIntake = index + 1;
            }
            
            saveData();
            updateWaterTracker();
            updateDashboard();
        }

        function updateWaterTracker() {
            const glasses = document.querySelectorAll('.water-glass');
            glasses.forEach((glass, index) => {
                if (index < appData.waterIntake) {
                    glass.classList.add('filled');
                } else {
                    glass.classList.remove('filled');
                }
            });
            
            document.getElementById('waterCount').textContent = appData.waterIntake;
            const waterProgress = (appData.waterIntake / appData.dailyGoals.water) * 100;
            document.getElementById('waterProgressBar').style.width = Math.min(waterProgress, 100) + '%';
        }

        function resetWater() {
            appData.waterIntake = 0;
            saveData();
            updateWaterTracker();
            updateDashboard();
        }

        // Update dashboard statistics
        function updateDashboard() {
            document.getElementById('totalExercises').textContent = appData.exercises.length;
            document.getElementById('totalMeals').textContent = appData.meals.length;
            document.getElementById('waterGlasses').textContent = appData.waterIntake;
            document.getElementById('bmiValue').textContent = appData.healthMetrics.bmi || '--';
            
            // Update progress bars
            const totalExerciseTime = appData.exercises.reduce((sum, ex) => sum + ex.duration, 0);
            const exerciseProgress = Math.min((totalExerciseTime / appData.dailyGoals.exercise) * 100, 100);
            document.getElementById('exerciseProgress').style.width = exerciseProgress + '%';
            
            const waterProgress = Math.min((appData.waterIntake / appData.dailyGoals.water) * 100, 100);
            document.getElementById('waterProgress').style.width = waterProgress + '%';
            
        }