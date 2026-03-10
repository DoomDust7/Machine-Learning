import pandas as pd
import numpy as np
from pathlib import Path
from sklearn.linear_model import LogisticRegression, Perceptron, SGDClassifier
from sklearn.svm import SVC, LinearSVC
from sklearn.ensemble import RandomForestClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.tree import DecisionTreeClassifier
from sklearn.preprocessing import StandardScaler

DATA_PATH = Path(__file__).parent / "data" / "titanic.csv"

EMBARKED_MAP = {"S": 0, "C": 1, "Q": 2}
TITLE_MAP = {
    "Mr": 1, "Miss": 2, "Mrs": 3, "Master": 4,
    "Lady": 5, "Countess": 5, "Capt": 5, "Col": 5,
    "Don": 5, "Dr": 5, "Major": 5, "Rev": 5,
    "Sir": 5, "Jonkheer": 5, "Dona": 5, "Mlle": 2, "Ms": 2, "Mme": 3,
}

CLASSIFIERS = {
    "Logistic Regression": LogisticRegression(max_iter=200),
    "Support Vector Machine": SVC(probability=True, kernel="rbf"),
    "Linear SVC": LinearSVC(max_iter=2000),
    "Random Forest": RandomForestClassifier(n_estimators=100, random_state=42),
    "K-Nearest Neighbors": KNeighborsClassifier(n_neighbors=3),
    "Naive Bayes": GaussianNB(),
    "Perceptron": Perceptron(max_iter=200),
    "Decision Tree": DecisionTreeClassifier(),
}

# Filled after training
age_medians: dict = {}
trained_models: dict = {}
model_accuracies: dict = {}
scaler = StandardScaler()
stats_cache: dict = {}


def _extract_title(name: str) -> int:
    import re
    match = re.search(r" ([A-Za-z]+)\.", name)
    if match:
        return TITLE_MAP.get(match.group(1), 5)
    return 5


def _engineer(df: pd.DataFrame, fit: bool = False) -> pd.DataFrame:
    df = df.copy()

    # Title
    if "Name" in df.columns:
        df["Title"] = df["Name"].apply(_extract_title)
        df.drop(columns=["Name"], inplace=True)
    else:
        df["Title"] = 1  # default Mr

    # Sex
    df["Sex"] = df["Sex"].map({"female": 1, "male": 0}).astype(int)

    # Embarked
    df["Embarked"] = df["Embarked"].map(EMBARKED_MAP).fillna(0).astype(int)

    # Age imputation
    if fit:
        for sex in [0, 1]:
            for pclass in [1, 2, 3]:
                median = df.loc[(df["Sex"] == sex) & (df["Pclass"] == pclass), "Age"].median()
                age_medians[(sex, pclass)] = median if not np.isnan(median) else 30.0

    mask = df["Age"].isna()
    for (sex, pclass), median in age_medians.items():
        df.loc[mask & (df["Sex"] == sex) & (df["Pclass"] == pclass), "Age"] = median
    df["Age"] = df["Age"].fillna(30.0)

    # Age band
    df["Age"] = pd.cut(df["Age"], bins=[-0.1, 16, 32, 48, 64, 200], labels=[0, 1, 2, 3, 4]).astype(int)

    # Fare fill
    df["Fare"] = df["Fare"].fillna(df["Fare"].median() if "Fare" in df.columns else 14.0)

    # Drop unused
    for col in ["PassengerId", "Ticket", "Cabin", "SibSp", "Parch"]:
        if col in df.columns:
            df.drop(columns=[col], inplace=True)

    return df


FEATURES = ["Pclass", "Sex", "Age", "Fare", "Embarked", "Title"]


def train():
    global scaler, stats_cache

    df = pd.read_csv(DATA_PATH)

    # --- Compute EDA stats before engineering ---
    stats_cache = _compute_stats(df)

    # Engineer features
    engineered = _engineer(df, fit=True)
    X = engineered[FEATURES]
    y = engineered["Survived"]

    scaler.fit(X)
    X_scaled = scaler.transform(X)

    for name, clf in CLASSIFIERS.items():
        clf.fit(X_scaled, y)
        acc = clf.score(X_scaled, y)
        model_accuracies[name] = round(float(acc), 4)
        trained_models[name] = clf

    print(f"Trained {len(trained_models)} models.")
    for name, acc in sorted(model_accuracies.items(), key=lambda x: -x[1]):
        print(f"  {name}: {acc:.4f}")


def _compute_stats(df: pd.DataFrame) -> dict:
    def survival_by(col):
        return (
            df.groupby(col)["Survived"]
            .mean()
            .mul(100)
            .round(1)
            .reset_index()
            .rename(columns={"Survived": "rate"})
            .to_dict(orient="records")
        )

    # Title extraction for stats
    df = df.copy()
    if "Name" in df.columns:
        df["Title"] = df["Name"].apply(_extract_title)
        title_labels = {1: "Mr", 2: "Miss", 3: "Mrs", 4: "Master", 5: "Rare"}
        df["TitleLabel"] = df["Title"].map(title_labels)
    else:
        df["TitleLabel"] = "Unknown"

    age_bins = pd.cut(df["Age"], bins=[-0.1, 16, 32, 48, 64, 200],
                      labels=["0-16", "16-32", "32-48", "48-64", "64+"])
    df["AgeGroup"] = age_bins

    sex_stats = [
        {"category": "Female", "rate": round(df[df["Sex"] == "female"]["Survived"].mean() * 100, 1)},
        {"category": "Male", "rate": round(df[df["Sex"] == "male"]["Survived"].mean() * 100, 1)},
    ]

    pclass_stats = (
        df.groupby("Pclass")["Survived"].mean().mul(100).round(1)
        .reset_index()
        .rename(columns={"Pclass": "category", "Survived": "rate"})
    )
    pclass_stats["category"] = pclass_stats["category"].map({1: "1st Class", 2: "2nd Class", 3: "3rd Class"})
    pclass_stats = pclass_stats.to_dict(orient="records")

    age_stats = (
        df.groupby("AgeGroup", observed=True)["Survived"].mean().mul(100).round(1)
        .reset_index()
        .rename(columns={"AgeGroup": "category", "Survived": "rate"})
    )
    age_stats["category"] = age_stats["category"].astype(str)
    age_stats = age_stats.to_dict(orient="records")

    title_stats = (
        df.groupby("TitleLabel")["Survived"].mean().mul(100).round(1)
        .reset_index()
        .rename(columns={"TitleLabel": "category", "Survived": "rate"})
    )
    title_stats = title_stats.to_dict(orient="records")

    return {
        "by_sex": sex_stats,
        "by_pclass": pclass_stats,
        "by_age": age_stats,
        "by_title": title_stats,
        "total_passengers": int(len(df)),
        "survival_rate": round(float(df["Survived"].mean() * 100), 1),
    }


def predict(pclass: int, sex: str, age: float, sibsp: int, parch: int, fare: float, embarked: str):
    row = pd.DataFrame([{
        "Pclass": pclass,
        "Sex": sex,
        "Age": age,
        "SibSp": sibsp,
        "Parch": parch,
        "Fare": fare,
        "Embarked": embarked,
    }])

    engineered = _engineer(row, fit=False)
    X = engineered[FEATURES]
    X_scaled = scaler.transform(X)

    results = []
    votes_survived = 0

    for name, clf in trained_models.items():
        pred = int(clf.predict(X_scaled)[0])
        if hasattr(clf, "predict_proba"):
            prob = float(clf.predict_proba(X_scaled)[0][1])
        elif hasattr(clf, "decision_function"):
            score = clf.decision_function(X_scaled)[0]
            prob = float(1 / (1 + np.exp(-score)))
        else:
            prob = float(pred)

        if pred == 1:
            votes_survived += 1

        results.append({
            "model": name,
            "survived": bool(pred),
            "probability": round(prob, 3),
            "accuracy": model_accuracies.get(name, 0.0),
        })

    results.sort(key=lambda x: -x["accuracy"])

    # Best model (highest accuracy that has probability)
    best = next((r for r in results if "Random Forest" in r["model"]), results[0])
    overall_survived = bool(votes_survived > len(results) / 2)
    avg_prob = round(sum(r["probability"] for r in results) / len(results), 3)

    return {
        "survived": overall_survived,
        "probability": avg_prob,
        "votes_survived": votes_survived,
        "total_models": len(results),
        "model_predictions": results,
    }
