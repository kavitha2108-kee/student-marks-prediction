# Student Marks Prediction using Linear Regression

A beginner AI/ML web app that predicts marks from study hours.

## Features
- Linear Regression model built with Scikit-learn
- Flask backend and responsive HTML, CSS and JavaScript frontend
- Input validation and error handling

## Tools
Python, Pandas, NumPy, Matplotlib, Scikit-learn, Joblib, Flask, Google Colab, GitHub

## Dataset
`student_marks.csv` has 20 rows of sample (made-up) data with study hours and marks.

## Model
- Split: 16 training rows, 4 testing rows
- Equation: Marks = 9.02 × Hours + 8.12

| Metric | Score |
|---|---|
| MAE | 1.01 |
| MSE | 1.10 |
| R² | 0.9991 |

![Regression graph](regression_graph.png)

## Project structure
- `Student_Marks_Prediction.ipynb` - training and testing notebook
- `app.py` - Flask backend
- `model.joblib` - trained model
- `templates/index.html` - web page
- `static/style.css` - design
- `static/script.js` - connects the page to the backend
- `requirements.txt` - libraries

## How to run
```
pip install -r requirements.txt
python app.py
```
Then open http://127.0.0.1:5000

## Limitations
The data is small and artificial, so the scores do not show real-world accuracy.
Marks also depend on sleep, attendance and prior knowledge.
Enter study hours from 0 to 10.
